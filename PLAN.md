# Parc Fermé — Plan

Working name: **Parc Fermé** (fallback: **Slipstream**). Project folder stays `f1-insights`.
Home-screen label: "Parc Fermé" (10 chars, fits under the iPhone icon).

A clean, fast, personal F1 app: standings, calendar and results. No bloat.
Personal, non-commercial use only. Installable on iPhone as a home-screen web app (PWA).

Status: **live** at https://parc-ferme-beta.vercel.app. Version 2 (§9, Pit board + circuit panel, podiums, practice tabs) built and deployed 2026-12-14. The user rejected the Pit board look (plain, cheap); Version 3 (§10, Pit wall look from the user's Stitch mockups) built and deployed 2026-12-14; the user was still not convinced. **Version 4 (§11, "Race card" look from the user's reference) agreed and built 2026-12-14; motion pass built 2026-12-14, waiting for the user's review on the phone.** Open: the extra OpenF1 detail in §9.2.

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


---

## 10. Version 3: "Pit wall" look (agreed and built 2026-12-14)

Why: the Pit board look (v2) felt plain and cheap. The user wants the app to feel like real F1 team
telemetry / pit-wall engineering screens, with monospace numbers. Lesson: the v2 look was chosen from a
rough sketch with no real fonts. This time the reference is a set of finished-looking mockups the user
made in Google Stitch: `mockups/stitch_f1_pit_wall_telemetry/` (home, race_detail, standings, calendar).

### 10.1 Look (from the mockups)
- **Pit-wall screen:** dark ground (#111318), panels (#1e2025 / #1a1b21) with a header strip:
  small uppercase label on the left, value on the right. Thin 1px rules (#34373f), 4px corners, no shadows.
- **Type:** Geist for text, **Geist Mono for every number** (times, gaps, points, dates, rounds),
  small uppercase labels with wide tracking (12px, 0.08em). Race name in a larger Geist/Metrophobic headline.
- **Accent: amber** #FFBA43 (kept by the user): next race, active tab, P1, countdown, selected sector.
  Never used as decoration.
- **Team colours as data channels:** a 4px stripe beside names; each driver's line in charts in team colour.
- **Sectors:** S1 green #22C55E, S2 amber #FFBA43, S3 purple #D25AFD (as in the mockups).
- **Light mode kept** (user's choice): follows the phone setting. Built from the mockups' light tokens
  (ground #f9f9ff, surfaces #f3f3fa / #ededf4, ink #1a1b21, amber deepened to #805600 for contrast),
  same structure. Dark is the lead look.
- Header keeps the app's name, "Parc Fermé", in the pit-wall header style, with the season picker on the
  right (instead of the mockups' round code). The dot is green only while a session is live.
- Bottom tab bar as in the mockups: icon + uppercase label, amber line over the active tab.
- No fake data anywhere: every chart and number comes from the APIs.

### 10.2 Screens
- **Home:** next-race panel (name, circuit, race local time, countdown, small sector map),
  schedule table (session / day / local start, race in amber), latest result panel with a
  **real lap-time chart** of the top 3 (their laps in that session, from OpenF1 `laps`, team colours)
  above the P1–P3 table, standings top 3 with points bars. Off-season keeps the season-complete
  version in the new style.
- **Standings:** points trace (top 3 drivers as lines in team colour, legend with points, gap to
  leader), Drivers / Constructors tabs, table with position, team stripe, name + code, gap, points,
  and a points bar.
- **Calendar:** season progress bar (done / next / to go), next race as an amber-outlined panel with
  countdown and race time, **every finished round** with podium blocks (P2 / P1 / P3, P1 raised
  in amber with time, others with gap), then **every upcoming round** as a row. Cancelled rounds
  stay in place, struck through. Testing stays at the top, compact.
- **Race detail:** header (round, name, dates), session tabs **FP1, FP2, FP3, (Sprint Quali, Sprint), Quali,
  Race** in the mockup's tab style, results table (pos, driver, time/gap, points), circuit panel as
  a data sheet (map with the 3 sectors and corners, length, laps, lap record, holder), and the
  weekend schedule table (not in the mockup; added in the same style).
- **Driver / Team detail:** not mocked; built in the same panel language (header panel with number,
  team stripe and key stats; points trace; per-round results table).

### 10.3 Data notes
- Lap-time chart: OpenF1 `laps` for the session, 3 drivers (3 requests, cached).
- Circuit length / laps: from f1api.dev's circuit data if it is reliable enough and browser-readable
  (to check); otherwise a small hand-kept table next to the lap records.

### 10.4 Settled during the build (user OK 2026-12-14, finish review)
- Approved comps: the user's own Stitch mockups (a pin of the look; no generated alternatives).
- Times on the 24-hour clock everywhere, as in the mockups.
- Race detail: full-width circuit map (not the mockup's half width) so corner numbers stay readable;
  corners that would collide are merged ("10–11"). Session tabs cover FP1–FP3 too. Schedule panel added.
- Calendar: testing at the top (compact), then progress, next round, every finished round newest first,
  every upcoming round.
- Places gained / lost stay in standings tables, inline beside the position.
- Country flags beside circuit names (not in the mockups) kept for quick recognition.
- Track length and race laps: hand-kept `TRACK` table in `src/data/circuits.ts` (f1api.dev's figures were wrong).

### 10.5 Order
1. User OKs this section.
2. Tokens + fonts (Geist, Geist Mono), shell (header, tab bar), shared panel / table patterns.
3. Screens: Home, Standings, Calendar, Race detail, Driver, Team. Content stays; the look changes.
4. Compare each screen with its mockup in light and dark, finish review, DESIGN.md rewritten, deploy.

---

## 11. Version 4: "Race card" look (agreed and built 2026-12-14)

Why: the Pit wall look (v3) still did not convince the user. They shared a reference (two iPhone screens of an
F1 race-engineer app: yellow hero card, big condensed numbers, segmented tick bars, warm grey ground). From it the
user picked: **big cards with few lines, yellow + orange, bold condensed numbers, tick bars**. We borrow the visual
language, not the screens: no F1 logo (trademark), and no "you are the driver" parts (YOU, attack / defend,
live speed and gear) because we have no live in-car data.

Approved mock (real fonts, real data): `.impeccable/mocks/v4/race-card.html` (Home, Race detail, Standings,
light and dark). Calendar mock approved too (same file).

### 11.1 Look
- **Ground:** warm pale grey (#efeeea), header strip #f6f5f2 with a small tab-shaped notch under it, cards
  #e4e3de with 14px corners, no rules and no shadows. A highlighted row is a white pill (#fff).
- **Light leads, dark follows** the phone setting: near-black ground #121211, cards #1f1f1d, pill #2d2d2a.
  Yellow cards stay yellow in dark.
- **Yellow #f5c543** = the hero card of each screen (next race countdown, championship leader, lap record),
  with black text and a black button.
- **Orange #e8642c** = "current": the current round in progress ticks, the selected sector, the active
  segmented tab, the next session, the round number on Race detail.
- **Type:** Saira Condensed (Google Fonts, self-hosted) for everything, 500–900. Huge numbers 900;
  names and values 800; labels 700 uppercase. Tabular figures. Monospace is dropped (user's choice).
- **Tick bars:** segmented bars for season progress (rounds), sector times, points vs leader.
- **Rows:** position (P01) in pale ink, 4px team stripe, NAME in caps, value right-aligned.
- **Map:** grey track with the selected sector in orange, corner numbers, start / finish mark.
- **Segmented buttons** for tabs (session tabs, Drivers / Teams): grey pills, active one orange.
- Tab bar: icon over caps label, active in ink, others pale.
- No fake data: every number comes from the APIs.

### 11.2 Screens
- **Home fits on one screen (no scrolling).** Next race card (countdown, race start, round ticks,
  weekend session chips FP1 ✓ … RACE with the next one in black, Race details button), latest result card
  (latest session's top 3 during a weekend, last race podium between weekends, "Full →"), and two leader tiles
  (drivers' and teams' leader, points, lead over P2). Off-season: season-complete version of the same.
  Moved off Home: full schedule, lap-time chart, lap record (to Race detail), teams list (Standings).
- **Race detail:** ROUND 11/23 and RACE IN (or the winner) as giant numbers; S1–S3 sector buttons with
  times and tick bars driving the map; lap record yellow card + laps / length tile; segmented session tabs;
  results card; lap-time chart (real laps, top 3); weekend schedule.
- **Standings:** yellow leader card (name, points, lead, season ticks), Drivers / Teams segmented tabs,
  rows with stripe, name + team, places gained / lost, points, gap and a points tick bar.
- **Calendar** (mock approved 2026-12-14): yellow next-round card (name, race in, dates, round ticks, done /
  cancelled / to go), then **Results / Ahead tabs** (replaces v3's single long page). Results: podium cards
  newest first (P2 · P1 yellow with race time · P3, gaps), cancelled rounds struck through in place, pre-season
  testing last. Ahead: a row per upcoming round (round, name, circuit, dates).
- **Driver / Team detail:** same language (yellow card with position and points, rows per round).

### 11.3 Motion
Built in with v4 (structural):
- shared motion tokens (one duration scale, one easing);
- tick bars fill segment by segment when a card appears;
- countdown digits roll when they change (kept from v3);
- a short slide when opening a detail screen and going back.

After the build, a separate motion pass reviewed on the deployed app with the user: cards settling in on first
load, the selected sector running around the map, chart lines drawing in, tabs sliding between views, the live
dot and next-session chip pulsing during a weekend. Everything off under Reduce Motion.

Motion pass built 2026-12-14:
- cards settle in on open (fade + 10px rise, 50ms stagger);
- the map draws the lap sector by sector, a pressed sector redraws and a car dot runs round it;
- points and lap-time lines reveal left to right;
- segmented tabs get a sliding orange thumb;
- podium steps rise (P1, then P2, then P3);
- the next-session chip breathes.

Under Reduce Motion, delays and loops are dropped too, so everything shows at once and nothing loops.
To review with the user on the phone; trim anything that reads as decoration.

### 11.4 Settled during the build
- Standings drops v3's points-trace chart (not in the mock); points charts stay on driver and team pages.
- Race detail: sector times are the fastest lap of whoever topped the shown session (note under them);
  with no sector tapped the whole lap is orange. The header shows the race name, a back chevron and the dates.
- App icon: yellow ground, black skewed card with a season tick bar (current tick orange).

### 11.5 Order
1. Calendar mock, user OK (done).
2. Tokens + font (Saira Condensed), shell (header with notch, tab bar), card / row / tick-bar / segmented patterns,
   motion tokens.
3. Screens: Home (one screen), Race detail, Standings, Calendar, Driver, Team.
4. Compare with the mock in light and dark at iPhone size, finish review, DESIGN.md rewritten, deploy.
5. Motion pass with the user.
