# Parc Fermé — Plan

Working name: **Parc Fermé** (fallback: **Slipstream**). Project folder stays `f1-insights`.
Home-screen label: "Parc Fermé" (10 chars, fits under the iPhone icon).

A clean, fast, personal F1 app: standings, calendar and results. No bloat.
Personal, non-commercial use only. Installable on iPhone as a home-screen web app (PWA).

Status: **live** at https://parc-ferme-beta.vercel.app. Version 2 (§9, Pit board + circuit panel, podiums, practice tabs) built and deployed 2026-12-14. Open: the extra OpenF1 detail in §9.2.

---

## 1. Goals

- See driver and team standings at a glance.
- See the season calendar in order, with session times in my local time.
- Open any race and see its results (race, sprint, qualifying, sprint qualifying).
- Browse past seasons (2023 onwards), current season by default.
- Feel like a native iPhone app: fast, works offline for anything already loaded.

### Non-goals (for now)

- Live timing during sessions (needs OpenF1 paid plan).
- Notifications / reminders.
- Accounts, logins, user data.
- Any F1 logos or official branding.

---

## 2. Data source: OpenF1

Base URL: `https://api.openf1.org/v1` — free for 2023+, no auth, CORS open (`*`),
so the app calls it directly from the browser. **No backend needed.**

| Need | Endpoint | Key fields |
|---|---|---|
| Season calendar | `meetings?year=YYYY` | meeting_key, meeting_name, country_name, country_flag, circuit_short_name, circuit_image, date_start, date_end, is_cancelled |
| Session times | `sessions?year=YYYY` | session_key, meeting_key, session_type, session_name, date_start, date_end, is_cancelled |
| Driver standings | `championship_drivers?session_key=K` | driver_number, position_start/current, points_start/current |
| Team standings | `championship_teams?session_key=K` | team_name, position_start/current, points_start/current |
| Results | `session_result?session_key=K` | position, driver_number, points, number_of_laps, duration, gap_to_leader, dnf/dns/dsq |
| Driver info | `drivers?session_key=K` | full_name, name_acronym, team_name, team_colour, headshot_url |

Notes / quirks found while probing:

- **Rate limit: 3 requests/second and 30/minute** on the free tier (returns 429, no Retry-After).
  The client queue enforces both (3 per 1.1 s, 28 per 61 s); a 429 backs off 5 s, 10 s, 20 s…
  First visit to a season costs ~10 requests; switching several seasons in a minute queues.
- Qualifying results: `duration` and `gap_to_leader` are arrays `[Q1, Q2, Q3]`.
- Sprint sessions: `session_type = "Race"`, `session_name = "Sprint"`.
  Sprint quali: `session_type = "Qualifying"`, `session_name = "Sprint Qualifying"`.
- Championship data exists after both Sprints and Races.
- Standings key = the latest *completed* Race/Sprint session of the season.
- Calendar includes "Pre-Season Testing" meetings → show separately / de-emphasised.
- 2026 has two "Bahrain Grand Prix" meetings (one cancelled, one rescheduled) → handle `is_cancelled`.
  2026 cancelled: Bahrain (Apr 10) and Saudi Arabian (Apr 17) GPs.
- Repeated keys are ORed: `drivers?driver_number=22&driver_number=31` returns both.
- Empty queries return **404** `{"detail":"No results found."}`, which the client treats as `[]`.
- `drivers.country_code` is null → no nationality flags for drivers.
- Team standings have no logo → use team colour as the visual marker.

### Verified

- Whole season for one driver in **one request each** (tested with 2026):
  - Points progression: `championship_drivers?driver_number=N&meeting_key>=FIRST&meeting_key<=LAST`
  - All results: `session_result?driver_number=N&meeting_key>=FIRST&meeting_key<=LAST`
  - Always filter the rows against the season's own session list: the
    `meeting_key>=` query also returned one stray row from outside the season,
    and results include practice sessions (drop them).
- Older seasons (2023–2025) are best-effort: if a season is missing data, show what
  exists with an "incomplete data" note, not an error.

---

## 3. Screens

Bottom tab bar: **Home · Standings · Calendar**. Season picker in the header
(defaults to current season; 2023 → current).

### 3.1 Home
- Next race card: name, flag, circuit, countdown, all session times (local time).
- Latest result: podium (top 3) of the last completed race, tap → race detail.
- Top 3 drivers and top 3 teams, tap → Standings.
- Past seasons: show the final race + final standings instead of "next race".

### 3.2 Standings
- Segmented control: **Drivers | Teams**.
- Row: position, change since previous round (▲/▼), team colour bar, name, team, points.
- Tap a row → Driver / Team detail.

### 3.3 Calendar
- Rounds in order. Each: round number, flag, GP name, circuit, date range (local).
- States: completed (shows winner), **next** (highlighted), upcoming, cancelled (greyed).
- Sprint weekends marked.
- Testing shown at the top, de-emphasised.
- Auto-scroll to the next race.
- Tap → Race detail.

### 3.4 Race detail
- Header: GP name, flag, circuit image, dates.
- Session schedule (local times), with completed sessions marked.
- Result tabs (only those that exist): **Race · Sprint · Qualifying · Sprint Quali**.
  - Race/Sprint: pos, driver, team colour, laps, time/gap, points, DNF/DNS/DSQ.
  - Qualifying: pos, driver, Q1/Q2/Q3 times.

### 3.5 Driver / Team detail
- Driver: headshot, number, team, championship position + points,
  result per round (list), points-over-season chart.
- Team: drivers, championship position + points, points per round.

---

## 4. Tech

- **Vite + React + TypeScript**, client-side only.
- Routing: small router (React Router or hash routes) — final pick at setup.
- **PWA**: `vite-plugin-pwa` (manifest + service worker).
- Styling: plain CSS with design tokens (CSS variables) in one file, so the design
  can be swapped once chosen. Light + dark (navy night) via `prefers-color-scheme`; see §6.1.
- Charts: one small lib or hand-drawn SVG (only one chart needed).
- Dates: native `Intl.DateTimeFormat` in the device's local time zone (no date lib).

### Data layer
- One API client with a **request queue** (≤ 3 req/s, retry with backoff on 429).
- **Cache** responses locally (IndexedDB or localStorage):
  - Finished sessions / past seasons → cache forever (data never changes).
  - Current season lists & standings → short TTL (e.g. 1 h), stale-while-revalidate.
- Show cached data instantly, refresh in background.
- Treat the cache as rebuildable (iOS may clear it).

### iPhone specifics
- Install via Safari → Share → Add to Home Screen.
- `display: standalone`, apple-touch-icon, status-bar style, safe-area insets
  (notch / home indicator), no zoom on tap, momentum scrolling.

---

## 5. Hosting

- Local dev first (`npm run dev`, test on iPhone over the local network).
- Then **Vercel** (static deploy, free tier).
- **Supabase: not needed** — no accounts and no stored user data, and OpenF1 is
  called directly. Revisit only if we add something like favourites synced across
  devices or a server-side cache.

---

## 6. Design

Use **Impeccable** (https://github.com/pbakaus/impeccable, Apache-2.0) as the design skill.
Constraint: simple, not overcomplicated.

Workflow:
1. ~~Install into this project~~: done 2026-12-13 (v0.1.46, Claude Code, project scope, hooks on).
2. ~~`/impeccable init`~~: done 2026-12-13, wrote `PRODUCT.md`.
3. ~~`/impeccable shape`~~: done 2026-12-13, direction **Race ticket** chosen (brief below).
4. During the build: the hook checks every UI file as it's edited.
5. Per screen when done: `/impeccable critique <screen>` and `/impeccable polish <screen>`;
   before deploy: `/impeccable audit` + `/impeccable adapt` (iPhone sizes, safe areas).

### 6.1 Direction: Race ticket (agreed 2026-12-13; replaced by Pit board in v2, see §9.1 and DESIGN.md)

Chosen sketch (Home, 390×844): `.impeccable/mocks/decision/assigned.html`.

**Idea: every race is a ticket.**
- The next race is a full ticket. Its tear-off stub holds the countdown and a mini schedule drawn to true time.
- Finished rounds look punched and show the winner.
- Cancelled rounds keep their place, stamped **VOID**.

**Where the ticket look appears:** only the next-race card, the Calendar and the Race detail header.
Standings, results and driver/team tables stay plain, dense, standard lists. This keeps it from becoming a costume.

**Colour (light):**
- Deep-blue header and tab bar `#0f2a44`, pale blue-grey background `#e4ebf1`, white cards.
- Blue `#1f6feb` = next / selected.
- Red `#d7261e` only for VOID and DNF/DSQ.
- Team colours are the only other colour.

**Colour (dark), included in the first build:**
- A navy night version of the same look, not black and red.
- Deep navy background, slightly lighter navy cards and the same blue accent.
- Team colours are kept and checked for contrast.
- Follows `prefers-color-scheme`.

**Type:**
- Barlow Condensed for headings, positions and countdowns.
- Barlow or the system sans for names and body text.
- Numbers always fixed-width.
- One number style at every size.

**Rules taken from the alternatives:**
- Nothing disappears; it gets stamped (VOID / punched).
- The schedule is drawn to true time.
- Table columns never shift when values change.

**Home adapts to the moment:**
- **Before a session:** what's next and when.
- **Just after a session:** that session's result.
- **Other days:** next race + standings.
- **Off-season:** final race + final standings.

**Layout:**
- Header with the app name and a season picker.
- Native-style bottom tab bar (Home · Standings · Calendar).
- Standard iPhone controls: segmented control, back navigation.
- Phone first, with room for the notch and home bar.

**States:**
- Loading: placeholder shapes while data comes in, plus cached data shown instantly.
- Offline: an offline note.
- Gaps: older seasons with missing data show an "incomplete data" note.
- Sprint weekends are marked.
- Sessions are marked done, next or upcoming.
- Results show DNF/DNS/DSQ.

**Data sizes:** 20–22 rows of standings and results, and 24 rounds plus testing in the calendar.

**Motion:** only to show state changes (e.g. a ticket being punched), around 200 ms. Respect reduced motion.

**Never:** F1 logos or branding, news or media, ticket decoration inside data tables.

---

## 7. Build phases

1. ~~**Setup**~~: done 2026-12-13. Vite + React 19 + TS at the repo root, `react-router-dom` hash routes,
   `idb-keyval` cache, self-hosted Barlow / Barlow Condensed (`@fontsource`).
   Code: `src/api/` (client, queries, `useQuery`), `src/components/` (Shell, Status, Icons), `src/styles/`.
2. ~~**Calendar + Race detail**~~: done 2026-12-13. Ticket strip (punched winners, VOID, next/live stub),
   auto-scroll to next race, schedule with true-time bars, Race / Sprint / Quali / Sprint Quali tabs.
   Winners for the whole season come from one `session_result?position=1&meeting_key>=…` request.
   Dev-only clock override: open `http://localhost:5199/?now=2026-07-25T10:00:00Z#/calendar` to test race-weekend states.
3. ~~**Standings**~~: done 2026-12-13. Drivers | Teams (`?view=teams`), ▲/▼ measured from the start of the
   round's weekend (covers Sprint + Race), "After R10 Belgian GP" / "Final · 2026" label.
   Drivers missing from the latest entry list (substitutes) are looked up in one `drivers?driver_number=…` request.
4. ~~**Home**~~: done 2026-12-13. Adapts: a Race/Sprint/Quali result from the last 12 h leads; otherwise the
   next-race ticket (countdown + per-day mini schedule) leads; then last race podium, top-3 drivers and teams.
   Off-season / past seasons: "2026 season complete", champions, final race podium, final standings.
5. ~~**Driver / Team detail**~~: done 2026-12-13. Driver: headshot, team, P / pts / wins / podiums, cumulative
   points chart (tap or drag for any round), per-round Quali / Sprint / Race / Pts table. Team: drivers, chart,
   points scored per round. The chart line uses the team colour only when it holds 3:1 contrast in both themes,
   otherwise the accent blue (most team colours fail on white).
6. ~~**PWA + iPhone polish**~~: done 2026-12-13. `vite-plugin-pwa` manifest + service worker (app shell and fonts
   precached, race media cache-first), ticket-stub app icon (`public/icons/`). Impeccable finish review: 8 fixes +
   3 regressions fixed, verdict **ship**; `DESIGN.md` + `.impeccable/design.json` written from the build.
   Still to do: install on the iPhone and try it (touch on the chart, safe areas, offline).
7. ~~**Deploy**~~: done 2026-12-13 with the Vercel CLI (`npx vercel --prod`), project `parc-ferme`,
   https://parc-ferme-beta.vercel.app. To deploy each push automatically, connect the GitHub repo in Vercel.

---

## 8. Open questions

- ~~App icon~~: a tilted race ticket with a blue stub (`public/icons/icon.svg`). Change it if you prefer another.
- Git remote: the repo was renamed to `EricP7/parc-ferme`, and port 22 to GitHub is blocked on this network.
  Pushing works via `ssh://git@ssh.github.com:443/...`. `origin` hasn't been updated yet (your call).

## 9. Version 2: redesign + content (built and deployed 2026-12-14; extra detail still to decide)

### 9.1 New look: "Pit board" (agreed 2026-12-14)
A **redesign** replacing Race ticket. Chosen sketch: `.impeccable/mocks/decision/model-pick.html`
(the other two cards are kept beside it as the spent hand). Mode: Operate, phone-first PWA.

- **Idea:** every key fact is a plate on the pit board the team holds out to the driver: big slotted
  numbers, one fact per plate, readable at a glance. Refuses the gamey F1 concept look (no fake telemetry,
  no "attack" buttons) and the official app's black-and-red.
- **Palette:** matte black board, white numeral plates, **yellow only for "next / now / selected"**
  (the countdown plate, P1 in a fresh result, the active tab). Team colours as small tabs beside a name.
  Light mode keeps the black board as an object on a pale pit-wall grey; dark mode is the board everywhere.
- **Type:** a condensed signage display face for plates, numbers and headings (sketch: Big Shoulders Display),
  a plain sans for names and text (sketch: Archivo); all numbers tabular. The "technical" feel from A comes
  from thin rules, tabular times and the true-time schedule, not from monospace costume.
- **Signature move:** the slotted plate. The next race is always a board of plates (round, race time,
  countdown in yellow); when a number changes (countdown, a new result), its plate flips like a split-flap.
  Off with reduced motion.
- **Keeps:** three tabs; Home adapting to the weekend; true-time schedule; the points chart (yellow line).
- **Home first screen:** header with season; next-race board (always big); fresh results as P-plates
  (P1 yellow) when a session just ended; drivers top 3; then teams.
- **Elsewhere:** Calendar rows with a round plate, name, dates, and for finished races **P1–P3 as three small
  plates** (codes); the next race with the yellow countdown plate; cancelled rounds kept in place, greyed and
  marked cancelled. Race detail: plate header, schedule, result tabs **including FP1–FP3**.
  Standings: position plates, team tab, points in display numerals. Driver/Team: number plate header, chart.
- **Light and dark** both designed. Old `DESIGN.md` (Race ticket) is replaced at the end by the documenter.

### 9.2 Content changes
- **Calendar:** each finished race shows the **whole podium** (P1–P3), not just the winner.
  Data: the same single season request, with `position<=3` instead of `position=1`.
- **Practice sessions:** FP1–FP3 get result tabs in race detail (best lap, gap, laps), next to quali and race.
  Data: `session_result` for practice sessions (already available).
- **Circuit panel on each race** (race detail; small version on the next-race board):
  - **Track map with the 3 sectors and numbered corners.** Outline + corners from the MultiViewer circuits API
    (`api.multiviewer.app/api/v1/circuits/{circuit_key}/{year}`, public, browser-readable, same `circuit_key`
    as OpenF1). It has no timing-sector boundaries, so they're derived once per circuit from a real lap:
    OpenF1 `laps` (sector times) + `location` (car position at the end of S1 and S2), snapped to the outline.
    Cached forever per circuit and year. Fallback if a circuit fails: outline without sectors.
    Drawn as our own SVG in the Pit board style (S1/S2/S3 as three tones, yellow for the selected sector).
  - **Fan name of the circuit:** a small hand-kept table by `circuit_key` (Monza, Spa, Interlagos,
    Red Bull Ring, COTA, Albert Park, Marina Bay...), falling back to OpenF1's `circuit_short_name`.
    The official name stays as the smaller second line.
  - **Track record and holder:** not in OpenF1 or MultiViewer, so a hand-kept table of the **official lap
    record** (fastest race lap on the current layout): time, driver, year. Each season the app also checks
    that year's race fastest lap (OpenF1 `laps`) and shows a new record if it's faster, so it doesn't go stale.
    Layout changes (e.g. Barcelona 2023, Albert Park 2022, Yas Marina 2021) reset the record.
- **More detail: to decide.** You'll look through the OpenF1 data and pick what to add. Candidates on the free tier,
  after a session ends: `starting_grid`, `pit` (stops and times), `stints` (tyre compounds), `laps` (lap times, sectors),
  `race_control` (flags, penalties, safety car), `weather`, `overtakes`. Live in-session data probably needs
  OpenF1's paid tier (to check).

### 9.3 Order
1. `/impeccable shape` (redesign), you pick a direction, update §9.1 with it.
2. Decide the extra data for §9.2 and add it to this plan.
3. Build: new tokens and components first, then screen by screen; content changes go in with their screens.
4. Finish review, `DESIGN.md` rewritten, deploy.

Done 2026-12-14: steps 1, 3 and 4. Step 2 (extra data) is still open.
Notes from the build:
- Sector boundaries are checked against the lap's shape; if the newest race's position data is bad,
  the app tries the two races before it. Lap and position data is cached (it never changes).
- MultiViewer letters split corners (1A, 12A); they are shown as labelled.
- Lap records in `src/data/circuits.ts` are hand-kept and some still need checking against official sources.
