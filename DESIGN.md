---
name: Parc Fermé
description: A phone-first F1 season companion read like a pit board.
colors:
  pit-wall: "#e6e7e3"
  panel: "#f7f7f4"
  line: "#c9cbc5"
  line-soft: "#dcddd8"
  ink: "#141517"
  ink-2: "#4d5157"
  ink-3: "#7b7f86"
  board: "#161719"
  board-2: "#26282c"
  board-line: "#34373c"
  board-ink: "#f2f2ee"
  board-ink-2: "#a9acb2"
  tabbar: "#0f1012"
  enamel: "#f2f2ee"
  enamel-ink: "#141517"
  signal-yellow: "#ffd000"
  signal-yellow-ink: "#141517"
  up: "#13804a"
  down: "#c23a2b"
  sector-2: "#8f9399"
  sector-3: "#565a61"
  night-ground: "#0d0e10"
  night-panel: "#17181b"
  night-line: "#2c2e33"
  night-line-soft: "#222428"
  night-ink: "#efefeb"
  night-ink-2: "#a9acb2"
  night-ink-3: "#74787f"
  night-board: "#1b1d20"
  night-board-2: "#2c2e33"
  night-board-line: "#383b40"
  night-tabbar: "#0a0b0c"
  night-up: "#4cc98a"
  night-down: "#ff7a6b"
typography:
  display:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "2rem"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "0.01em"
  plate-numeral-big:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "62px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.02em"
  plate-numeral:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "34px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.02em"
  title:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.06em"
  body:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "tnum"
  name:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1.2
  label:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  board: "8px"
  plate: "4px"
  picker: "6px"
  segment: "5px"
  tag: "3px"
  tab: "2px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  board:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-ink}"
    rounded: "{rounded.board}"
    padding: "12px"
  plate:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.enamel-ink}"
    typography: "{typography.plate-numeral}"
    rounded: "{rounded.plate}"
    height: "46px"
  plate-big:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.enamel-ink}"
    typography: "{typography.plate-numeral-big}"
    rounded: "{rounded.plate}"
    height: "72px"
  plate-yellow:
    backgroundColor: "{colors.signal-yellow}"
    textColor: "{colors.signal-yellow-ink}"
    rounded: "{rounded.plate}"
  plate-label:
    backgroundColor: "{colors.board-2}"
    textColor: "{colors.board-ink}"
    rounded: "{rounded.plate}"
    width: "72px"
  plate-row:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-ink}"
    rounded: "{rounded.plate}"
    height: "32px"
  plate-row-dark:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.enamel-ink}"
    rounded: "{rounded.plate}"
    height: "32px"
  segmented-item:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-ink-2}"
    rounded: "{rounded.segment}"
    height: "34px"
    padding: "0 12px"
  segmented-item-selected:
    backgroundColor: "{colors.signal-yellow}"
    textColor: "{colors.signal-yellow-ink}"
    rounded: "{rounded.segment}"
    height: "34px"
  tabbar-tab:
    backgroundColor: "{colors.tabbar}"
    textColor: "{colors.board-ink-2}"
    height: "56px"
  tabbar-tab-active:
    backgroundColor: "{colors.tabbar}"
    textColor: "{colors.signal-yellow}"
    height: "56px"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.board}"
    padding: "8px 12px 12px"
  tag:
    textColor: "{colors.ink}"
    rounded: "{rounded.tag}"
    height: "18px"
    padding: "0 6px"
---

# Design System: Parc Fermé

## Overview

**Creative North Star: "The Pit Board"**

Every key fact is a plate hung on a pit board: a matte black panel with slots, a short label plate on the left, a wide white enamel plate on the right carrying one big condensed numeral or word. The reader takes it in the way a driver reads the board passing the pit wall, in one glance, without hunting. Round, race time, countdown, position, points: each gets its own plate, and the plate is the hierarchy.

Black boards carry the important things in both themes (header, next-race board, race header, circuit panel, points chart, tab bar). In light mode they sit on a pale pit-wall grey; in dark mode the ground itself goes near-black and the boards lift one step above it. Everything else (standings, results, the season calendar) is a plain ruled list on the ground with small plates for positions. One signal colour, yellow, marks what is next, what is happening now, and what is selected; nothing else is allowed to borrow it.

The world rejects the gamey F1 concept app (fake telemetry, mode buttons, glowing HUDs) and the official app's black-and-red. Team identity enters only as small separate colour tabs beside a name, never as a fill.

**Key Characteristics:**
- Black slotted boards with white enamel plates and big Big Shoulders numerals.
- One signal colour, yellow, for next / now / selected only.
- Flat: no ambient shadows, hairline rules, square-ish 4px plates inside 8px boards.
- Tabular figures everywhere; Archivo for names and running text.
- Plates flip like a split-flap when their value changes.

## Colors

A near-monochrome world of board black, enamel white and pit-wall grey, with one signal yellow and team colours kept to 5px tabs.

### Primary
- **Board Black** (#161719 light, #1b1d20 dark): the board panels, header, circuit panel and chart ground. Secondary board tone **Board Slot** (#26282c / #2c2e33) fills label plates and idle sector toggles; **Board Rule** (#34373c / #383b40) draws board hairlines. Board text is **Board Ink** (#f2f2ee) and **Board Ink Muted** (#a9acb2). The tab bar is a deeper **Tabbar Black** (#0f1012 / #0a0b0c).
- **Enamel** (#f2f2ee) with **Enamel Ink** (#141517): the value plates on a board.

### Secondary
- **Signal Yellow** (#ffd000) with ink #141517: next / now / selected. See The Yellow Means Now Rule.

### Neutral
- **Pit-Wall Grey** (#e6e7e3 light) / **Night Ground** (#0d0e10 dark): the page ground.
- **Panel** (#f7f7f4 / #17181b): flat panels (results tables, status cards, skeletons).
- **Line** (#c9cbc5 / #2c2e33) and **Line Soft** (#dcddd8 / #222428): list rules, table rules, hover fills.
- **Ink** (#141517 / #efefeb), **Ink 2** (#4d5157 / #a9acb2), **Ink 3** (#7b7f86 / #74787f): text on the ground, in three steps.
- **Up** (#13804a / #4cc98a) and **Down** (#c23a2b / #ff7a6b): standings movement; Down also marks DNF/DSQ positions and void results in tables.
- **Sector tones:** S1 enamel (#f2f2ee), S2 mid-grey (#8f9399), S3 dark grey (#565a61) drawn dashed.

### Named Rules

**The Yellow Means Now Rule.** Yellow is reserved for next / now / selected: countdown and live plates (and the matching schedule flag and day-track mark); the next round's plate on the Calendar; P1 of a fresh result on Home; the active tab, the selected segment, and the selected sector on the circuit map; the points-chart line; and the championship leader (P1 plate in standings and on a driver or team header, and the season champion on the off-season Home board), which is the only standings exception. Wins and past P1s are never yellow: a finished round's podium and a past race's P1 use the row plate. Three interaction and wayfinding uses are also sanctioned: links and focus rings in dark mode (where ink would vanish), the one retry button on a status card, and the start/finish mark on the circuit maps.

**The Plate Follows The Ground Rule.** List plates (standings positions, result P-plates, calendar round numbers, podium positions) are black on the pale pit-wall ground in light mode, because white enamel would vanish into it, and white enamel in dark mode. Plates on a board are always white enamel.

**The Team Tab Rule.** Team colour appears only as a separate 5px tab (22px tall in lists, 26px in a board slot, 14px in a podium chip). It never fills a plate, row, or text.

## Typography

**Display Font:** Big Shoulders Display (700, 800, 900), with Arial Narrow fallback. Condensed signage for plates, numerals, headings, tags and tab-like controls, always uppercase.
**Body Font:** Archivo (400 to 700), with the system sans fallback. Names, meta lines, times and running text. The body sets `font-variant-numeric: tabular-nums` globally so every figure aligns.

### Hierarchy
- **Headline** (900, 2.75rem, 0.92): the race name on the race-detail board.
- **Display** (900, 2rem, 1, 0.01em): screen titles, next-race board name, circuit name, chart readout, driver/team name.
- **Plate numerals** (900, 62px in a big slot, 34px in a standard slot, 30px on the detail board; 20 to 28px on list and fact plates): the facts themselves.
- **Title** (800, 1.125rem, 1.1, 0.06em): section titles (“Drivers”, “Hungarian GP Qualifying”).
- **Points** (900 or 800, 1.5rem): standings points and result times at the row's end.
- **Body** (400, 0.9375rem, 1.4): running text.
- **Name** (700, 0.9375rem, 1.2): driver or team name in a row, with a 0.8125rem Ink 2 subline.
- **Label** (600, 0.8125rem): meta lines, screen subheads, section links (700); tab bar labels are 600 at 11px.

## Layout

Single column, phone-first, max width 640px, centred. Side gutters are 16px plus the safe-area inset; the main column pads its bottom by the 56px tab bar plus the safe area plus 32px. The header is sticky, the tab bar fixed, both extend under the safe areas.

Spacing is a 4-pt scale (4, 8, 12, 16, 24, 32). Boards pad 12px; plate slots stack with a 6px gap; a slot is a 72px label column and a fluid value column. Sections are separated by 24px (blocks on Home, board to section title) or a 32px section-title top margin. Lists are ruled rows of 48 to 64px minimum height with 1px Line rules top and bottom; there are no cards around list rows.

The weekend schedule on a board is drawn on true time: one track per day, each session a mark positioned at its real hour, labelled in the reader's local time with a “Local time” note.

## Elevation & Depth

Flat. Depth comes from tone alone: board black on pit-wall grey in light mode, board one step above the near-black ground in dark mode. There are no ambient or offset shadows.

**Shadow Vocabulary** (structural hairlines only):
- `inset 0 0 0 1.5px var(--board-line)`: the muted (outlined) plate, used for a cancelled race's slot value.
- `0 0 0 1px var(--ink)`: a hairline ring around the yellow next/live bar on the ground-level schedule, so yellow holds on pale grey.
- `0 0 0 1px rgba(127,127,127,0.35)`: the edge of a flag image.

## Shapes

Boards and panels round at 8px; plates, buttons, sector toggles and podium chips at 4px; tags at 3px; team tabs and day-track marks at 2px. The segmented control is an 8px black track with 5px items; the season picker rounds at 6px. Borders are hairlines: 1px Line on the ground, 1px Board Rule on boards, 1.5px for the season picker and tags. Plates clip their contents (`overflow: hidden`) so the flip animation stays inside the slot.

## Components

### Board (signature)
The pit board itself. Board Black, 8px radius, 12px padding, Board Ink text. A head with the race name (Display) and a meta line (flag, circuit, dates in Board Ink Muted), an optional mini circuit map (84 by 64), then slots: label plate left (Board Slot, 800, 19px, 0.06em), value plate right. The next-race board on Home always uses the big 72px slot for the countdown. A linked board scales to 0.99 on press. Race detail uses it as the header with the 44px name; a cancelled race strikes the name through (3px) in Board Ink Muted and shows an outlined “Cancelled” plate.

### Plate
An enamel rectangle with a Big Shoulders 900 face. Tones: enamel (default, on boards and as off-season teams' champion), **yellow** (see The Yellow Means Now Rule), **row** (list plates, see The Plate Follows The Ground Rule), **label** (Board Slot fill, 800 weight, for slot labels and fact labels like “Wins”), **muted** (transparent with a Board Rule inset ring). Countdown units (h, m, d) are set at half size. When the value changes the face flips down from -80deg over 320ms with the out-expo ease.

### Result plates
Top three of a session on Home: a 44px column with a 32px P-plate, a 5px team tab, the name block, and the time or gap in display 800 at 1.5rem. Rows are 48px minimum with Line rules. P1 is yellow only while the result is fresh.

### Standings list
Ruled rows (50px minimum): 30px position plate, movement (Up/Down with a 12px arrow), team tab, name block, points in display 900, chevron in Ink 3. Hover fills Line Soft, press fills Line. The leader's plate is yellow; everyone else uses the row plate.

### Calendar
Pre-season testing sits above as compact 44px Ink 2 rows. Each round is a ruled row (64px minimum): a 34px round plate (yellow for the next round, row plate otherwise, a dash for cancelled), the name in Display at 1.5rem with flag and a Sprint tag, a meta line, and for finished rounds the podium as three chips (row-plate position, 4px team tab, three-letter code). The side slot carries a yellow countdown or live plate for the next round and a muted row plate reading “Cancelled” for a cancelled one. Cancelled rounds keep their place at 50% opacity with the name struck through. Finished rounds read quieter (round plate at 75%).

### Circuit panel
A board carrying the real circuit outline in three sector strokes (5px): S1 enamel, S2 mid-grey, S3 dark grey dashed (2 7). Corners are labelled with MultiViewer's corner labels, including letters (1A), set in display 800 at 78% Board Ink, pushed off the track to the outside of the bend. The start/finish line is marked. Sector toggles below are 34px Board Slot buttons with a swatch; the pressed one turns yellow and the map strokes that sector yellow and dims the others to 45%. A lap-record row closes the panel: label plate, enamel time plate, holder and year.

### Points chart
A board with a display 900 readout, a recessive Board Rule grid, 10px tabular axis labels, a dashed crosshair, and one 2px yellow line ending in a display label. Touch scrubs horizontally (`touch-action: pan-y`).

### Results table
A dense standard table on a flat Panel: display 800 13px uppercase headers over a 1.5px Ink rule, 7px cell padding, Line Soft row rules, display 900 position numerals. Retired or disqualified rows set the position and status in Down and the name in Ink 2.

### Segmented control
A black board track (3px padding, 2px gap) of display 800 16px uppercase items, 34px tall. Idle items are Board Ink Muted (Board Ink on hover); the selected item is a yellow plate. Scrolls sideways when it overflows.

### Navigation
Header: the board, sticky, with the brand in display 900 at 1.75rem and a season picker (1.5px Board Rule outline, display 900 numerals, native select underneath at 16px so iOS does not zoom). Tab bar: fixed, Tabbar Black with a Board Rule top hairline, three tabs (Home, Standings, Calendar) of SVG icon over an 11px label; idle Board Ink Muted, active yellow. Focus rings on board controls are yellow.

### Buttons, links and status
The status-card button is a 40px display 900 uppercase plate with brightness 1.08 on hover, 0.98 scale on press, 50% opacity disabled. Section links (“Full result ›”) and the back button are 700-weight text with a 14px chevron, underlined on hover. Loading is a pulsing skeleton on a Panel; errors are a status card on a Panel with a Line border.

### Tag
An outlined 18px display 900 tag (1.5px currentColor border, 3px radius, 0.08em tracking), used for Sprint.

## Do's and Don'ts

### Do:
- **Do** put every key fact on its own plate: a label plate (72px) and a value plate in a 46px or 72px slot.
- **Do** keep yellow (#ffd000) to next / now / selected and the championship leader, exactly as The Yellow Means Now Rule lists.
- **Do** use black row plates (#161719) on the pit-wall ground in light mode and white enamel (#f2f2ee) in dark mode.
- **Do** show every session time in the reader's local time, and say so on the board (“Local time”).
- **Do** draw circuit sectors as S1 enamel, S2 mid-grey, S3 dashed dark grey, and label corners with MultiViewer's labels including letters (1A).
- **Do** carry team colour only as a separate 5px tab.
- **Do** keep figures tabular and set numerals in Big Shoulders Display.

### Don't:
- **Don't** make wins or past P1s yellow; a finished podium uses row plates.
- **Don't** use strike-through for anything but cancelled.
- **Don't** add shadows for depth; boards and panels are flat, separated by tone and 1px rules.
- **Don't** fill plates, rows or text with team colour.
- **Don't** use the official app's black-and-red pairing, or fake telemetry and HUD effects.
- **Don't** put white enamel list plates on the light pit-wall ground.
