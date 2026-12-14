// OpenF1 client: rate-limited request queue, retry on 429, and a local cache.
//
// - The free API allows 3 requests per second AND 30 per minute, so every request
//   goes through one queue that respects both windows (with a little margin).
// - 429 / 5xx / network errors retry with exponential backoff.
// - Responses are cached in IndexedDB keyed by URL. The cache is rebuildable:
//   iOS may clear it at any time, and every read tolerates its absence.

import { createStore, get as idbGet, set as idbSet } from 'idb-keyval'

export const BASE_URL = 'https://api.openf1.org/v1'

const LIMITS = [
  { max: 3, ms: 1100 }, // 3 per second (a little over 1 s for margin)
  { max: 28, ms: 61_000 }, // 30 per minute (kept under for margin)
]
const LONGEST = Math.max(...LIMITS.map((l) => l.ms))
const MAX_ATTEMPTS = 5

type Scalar = string | number | boolean
export type Params = Record<string, Scalar | Scalar[] | undefined>

/**
 * Builds an OpenF1 URL. Keys may carry a comparison operator,
 * e.g. { 'meeting_key>=': 1280 } → meeting_key>=1280. Arrays repeat the key (OpenF1 ORs them).
 */
export function buildUrl(path: string, params: Params = {}): string {
  const query = Object.entries(params)
    .flatMap(([k, v]) => (v === undefined ? [] : Array.isArray(v) ? v.map((x) => [k, x] as const) : [[k, v] as const]))
    .map(([k, v]) => {
      const op = k.match(/[<>]=?$/)?.[0]
      const key = op ? k.slice(0, -op.length) : k
      return op ? `${key}${op}${encodeURIComponent(String(v))}` : `${key}=${encodeURIComponent(String(v))}`
    })
    .sort()
    .join('&')
  return `${BASE_URL}/${path}${query ? `?${query}` : ''}`
}

// ---------------------------------------------------------------------------
// Rate-limited queue

const starts: number[] = [] // start times within the longest window, oldest first
const waiting: (() => void)[] = []
let timer: ReturnType<typeof setTimeout> | undefined

/** Milliseconds until another request may start (0 = now). */
function waitTime(now: number): number {
  let wait = 0
  for (const { max, ms } of LIMITS) {
    const recent = starts.filter((t) => now - t < ms)
    if (recent.length >= max) wait = Math.max(wait, ms - (now - recent[recent.length - max]))
  }
  return wait
}

function pump() {
  timer = undefined
  let now = Date.now()
  while (starts.length && now - starts[0] >= LONGEST) starts.shift()
  while (waiting.length && waitTime(now) === 0) {
    starts.push(now)
    waiting.shift()!()
    now = Date.now()
  }
  if (waiting.length && !timer) timer = setTimeout(pump, waitTime(now) + 5)
}

function slot(): Promise<void> {
  return new Promise((resolve) => {
    waiting.push(resolve)
    pump()
  })
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export class HttpError extends Error {
  readonly status: number
  constructor(status: number, url: string) {
    super(`OpenF1 responded ${status} for ${url}`)
    this.status = status
  }
}

async function fetchWithRetry<T>(url: string): Promise<T> {
  let lastError: unknown
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    await slot()
    try {
      const res = await fetch(url, { headers: { accept: 'application/json' } })
      if (res.ok) return (await res.json()) as T
      // OpenF1 answers 404 with a "No results found." body for empty queries.
      if (res.status === 404) return [] as unknown as T
      if (res.status !== 429 && res.status < 500) throw new HttpError(res.status, url)
      lastError = new HttpError(res.status, url)
      const retryAfter = Number(res.headers.get('retry-after'))
      // A 429 usually means the per-minute budget is spent: back off for seconds, not ms.
      const backoff = res.status === 429 ? 5000 * 2 ** attempt : 600 * 2 ** attempt
      await sleep(retryAfter > 0 ? retryAfter * 1000 : backoff)
    } catch (err) {
      if (err instanceof HttpError && err.status !== 429 && err.status < 500) throw err
      lastError = err
      if (!navigator.onLine) break
      await sleep(600 * 2 ** attempt)
    }
  }
  throw lastError
}

// ---------------------------------------------------------------------------
// Cache

export interface CacheEntry<T> {
  savedAt: number
  data: T
}

const store = typeof indexedDB !== 'undefined' ? createStore('parc-ferme', 'responses') : undefined

export async function readCache<T>(url: string): Promise<CacheEntry<T> | undefined> {
  if (!store) return undefined
  try {
    return await idbGet<CacheEntry<T>>(url, store)
  } catch {
    return undefined
  }
}

async function writeCache<T>(url: string, data: T): Promise<void> {
  if (!store) return
  try {
    await idbSet(url, { savedAt: Date.now(), data } satisfies CacheEntry<T>, store)
  } catch {
    // Storage full or unavailable: the app still works from the network.
  }
}

// ---------------------------------------------------------------------------
// Public fetch: de-duplicates identical in-flight requests and saves the result.

const inFlight = new Map<string, Promise<unknown>>()

export function fetchFresh<T>(url: string): Promise<T> {
  const existing = inFlight.get(url)
  if (existing) return existing as Promise<T>
  const p = fetchWithRetry<T>(url)
    .then(async (data) => {
      await writeCache(url, data)
      return data
    })
    .finally(() => inFlight.delete(url))
  inFlight.set(url, p)
  return p
}

/**
 * Same as fetchFresh for a value the app derives from several requests (e.g. a circuit map):
 * de-duplicated while running and saved under its own cache key.
 */
export function runCached<T>(key: string, run: () => Promise<T>): Promise<T> {
  const existing = inFlight.get(key)
  if (existing) return existing as Promise<T>
  const p = run()
    .then(async (data) => {
      await writeCache(key, data)
      return data
    })
    .finally(() => inFlight.delete(key))
  inFlight.set(key, p)
  return p
}

/** A saved copy when one exists and is young enough, otherwise the network. For data that rarely changes. */
export async function fetchCached<T>(url: string, maxAge = Number.POSITIVE_INFINITY): Promise<T> {
  const cached = await readCache<T>(url)
  if (cached && Date.now() - cached.savedAt < maxAge) return cached.data
  return fetchFresh<T>(url)
}

/** How long a cached response counts as fresh. */
export const FOREVER = Number.POSITIVE_INFINITY
export const HOUR = 60 * 60 * 1000
export const MINUTE = 60 * 1000
