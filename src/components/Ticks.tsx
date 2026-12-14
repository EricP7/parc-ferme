// Segmented tick bar: `on` filled ticks, an optional current tick in orange, the rest empty.

import type { CSSProperties } from 'react'

export function Ticks({ total, on, current, thin, label }: { total: number; on: number; current?: number; thin?: boolean; label?: string }) {
  if (total <= 0) return null
  return (
    <span className={`ticks${thin ? ' ticks--thin' : ''}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={i < on ? 'on' : i === current ? 'cur' : undefined} style={{ '--i': i } as CSSProperties} />
      ))}
    </span>
  )
}
