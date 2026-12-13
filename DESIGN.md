---
name: Parc Fermé
description: A phone-first F1 season companion where every race is a ticket.
colors:
  ticket-blue: "#0f2a44"
  shell-ink: "#ffffff"
  shell-ink-muted: "#b4c6d8"
  shell-line: "#2f4d6c"
  ground: "#e4ebf1"
  ticket-stock: "#ffffff"
  stub-stock: "#f3f7fa"
  line: "#d3dde6"
  line-soft: "#ebf0f4"
  ink: "#0f2a44"
  ink-muted: "#4a6178"
  ink-faint: "#8597a8"
  next-blue: "#1f6feb"
  next-blue-ink: "#ffffff"
  next-blue-soft: "#dce8fb"
  seg-track: "#d3dde7"
  seg-on: "#ffffff"
  void-red: "#d7261e"
  up-green: "#17834a"
  down-red: "#c2362b"
  tab-idle: "#9db3c8"
  tab-active: "#ffffff"
  night-shell: "#11304f"
  night-shell-ink: "#eef4fa"
  night-shell-ink-muted: "#9fb4c8"
  night-shell-line: "#2c5076"
  night-ground: "#0b1726"
  night-ticket-stock: "#132840"
  night-stub-stock: "#0f2135"
  night-line: "#24405c"
  night-line-soft: "#1b334d"
  night-ink: "#e8f0f7"
  night-ink-muted: "#a3b7cb"
  night-ink-faint: "#6d849b"
  night-next-blue: "#5d9cff"
  night-next-blue-ink: "#061629"
  night-next-blue-soft: "#19365a"
  night-seg-on: "#2a4a6d"
  night-void-red: "#ff6a5f"
  night-up-green: "#4fc98e"
  night-down-red: "#ff7d72"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "0.01em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "0.01em"
    fontFeature: "tnum"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.08em"
  numeral:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  body:
    fontFamily: "Barlow, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "tnum"
  body-small:
    fontFamily: "Barlow, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "tnum"
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.1em"
rounded:
  sm: "6px"
  md: "10px"
  seg-track: "9px"
  seg-item: "7px"
  tag: "4px"
  bar: "3px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  shell-header:
    backgroundColor: "{colors.ticket-blue}"
    textColor: "{colors.shell-ink}"
    typography: "{typography.headline}"
    padding: "12px 16px"
  ticket:
    backgroundColor: "{colors.ticket-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px"
    height: "84px"
  ticket-stub:
    backgroundColor: "{colors.stub-stock}"
    textColor: "{colors.ink}"
    width: "92px"
    padding: "8px"
  ticket-stub-next:
    backgroundColor: "{colors.next-blue}"
    textColor: "{colors.next-blue-ink}"
  next-ticket-stub:
    backgroundColor: "{colors.next-blue}"
    textColor: "{colors.next-blue-ink}"
    width: "112px"
    padding: "16px 12px"
  void-stamp:
    textColor: "{colors.void-red}"
    typography: "{typography.title}"
    rounded: "{rounded.tag}"
    padding: "2px 8px"
  podium-stub:
    backgroundColor: "{colors.ticket-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "12px"
  sprint-tag:
    backgroundColor: "{colors.next-blue-soft}"
    textColor: "{colors.next-blue}"
    rounded: "{rounded.tag}"
    height: "18px"
    padding: "0 6px"
  standings-row:
    backgroundColor: "{colors.ticket-stock}"
    textColor: "{colors.ink}"
    height: "44px"
    padding: "4px 8px 4px 12px"
  results-table:
    backgroundColor: "{colors.ticket-stock}"
    textColor: "{colors.ink}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
  segmented-control:
    backgroundColor: "{colors.seg-track}"
    rounded: "{rounded.seg-track}"
    padding: "2px"
  segmented-item-selected:
    backgroundColor: "{colors.seg-on}"
    textColor: "{colors.ink}"
    rounded: "{rounded.seg-item}"
    height: "32px"
  tab-bar:
    backgroundColor: "{colors.ticket-blue}"
    textColor: "{colors.tab-idle}"
    height: "56px"
  tab-bar-active:
    textColor: "{colors.tab-active}"
  button-primary:
    backgroundColor: "{colors.next-blue}"
    textColor: "{colors.next-blue-ink}"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 16px"
---

# Design System: Parc Fermé

## Overview

**Creative North Star: "The Race Ticket"**

The season is a strip of race tickets. The next race is a whole ticket with an accent-blue stub holding its countdown and a schedule drawn to true time; finished rounds are punched and carry the winner on their stub; cancelled rounds keep their place in the strip, faded, struck through and stamped VOID. A deep ticket-blue shell frames pale blue-grey ground, white ticket stock carries a faint security-print guilloche, and Barlow Condensed caps with tabular figures do the printing. At night the same stock turns navy; it never becomes black and red.

The ticket is a frame for races, not a costume for the whole app. Standings, results and driver/team detail are plain, dense, standard iPhone lists and tables on the same white stock, with no perforations, notches or punches inside data. Controls are native in feel: a segmented control, back navigation, a bottom tab bar. Team colours are the only hues beyond the system's blues, red and the up/down pair.

The build rejects the carbon-fibre, black-and-red F1 app default and any official F1 branding.

**Key Characteristics:**
- Ticket stock (white, navy at night) on blue-grey ground, framed by a ticket-blue shell and tab bar.
- Perforated stubs with semicircle notches; punched when done, accent when next or live, stamped VOID when cancelled.
- Condensed display caps and fixed-width figures everywhere numbers appear.
- Data stays plain: dense rows, hairline dividers, one soft shadow per card.
- One accent blue means next, selected and live; red means only VOID and DNF/DNS/DSQ.

## Colors

A two-blue world (ticket-blue frame, next-blue signal) on cool paper, with red held back for voided things and team colours carried as small swatches.

### Primary
- **Ticket Blue** (#0f2a44; night #11304f): the shell header, the tab bar (at 97% opacity with blur), and light-mode ink. The frame around everything.
- **Next Blue** (#1f6feb; night #5d9cff): the next or live race stub, the next session row, selected states, links ("Full result", "Standings", back), P1 and the championship leader's position and points, the sprint tag text, the primary button, focus rings. Its ink is white by day and deep navy (#061629) by night.
- **Next Blue Soft** (#dce8fb; night #19365a): sprint tag fill and text selection.

### Secondary
- **Void Red** (#d7261e; night #ff6a5f): the VOID stamp, the "Cancelled" schedule flag, DNF/DNS/DSQ position and status cells, void cells in driver results. Nothing else.
- **Up Green / Down Red** (#17834a / #c2362b; night #4fc98e / #ff7d72): standings movement arrows and counts only.

### Neutral
- **Ground** (#e4ebf1; night #0b1726): the page behind tickets; also the fill of notches and punch holes, so they read as cut through the stock.
- **Ticket Stock** (#ffffff; night #132840): every card, ticket, table and list surface.
- **Stub Stock** (#f3f7fa; night #0f2135): ticket stubs at rest and row hover.
- **Line / Line Soft** (#d3dde6 / #ebf0f4; night #24405c / #1b334d): perforation and table header rules / row dividers, chart grid, skeleton bars, empty schedule tracks.
- **Ink / Ink Muted / Ink Faint** (#0f2a44 / #4a6178 / #8597a8; night #e8f0f7 / #a3b7cb / #6d849b): primary text, secondary text and labels, completed/cancelled and chevrons.
- **Shell Ink** (#ffffff, muted #b4c6d8, line #2f4d6c): text, icon and outline on the shell; **Tab Idle** (#9db3c8) and **Tab Active** (#ffffff) in both themes.
- **Segmented** track #d3dde7 with white selected pill; night track #0f2135 with #2a4a6d pill.

### Named Rules
**The One Signal Rule.** Next Blue means "next, live, selected or tappable". It never decorates; if a blue element is none of those, it is wrong.

**The Red Is Void Rule.** Red is reserved for cancelled rounds and DNF/DNS/DSQ. Losses in the standings use the separate Down Red, and only on the movement indicator.

**The Team Colour Gate Rule.** Team colours appear as 4px row bars, 8px swatches and the detail-head tint. The points chart draws its single series in the team colour only when it holds 3:1 against both #ffffff and #132840; otherwise it falls back to Next Blue.

## Typography

**Display Font:** Barlow Condensed (600, 700), fallback Arial Narrow. Uppercase for names and titles; it prints race names, positions, points, countdowns, stub labels and the VOID stamp.
**Body Font:** Barlow (400, 500, 600), fallback the system sans. Driver and team names, meta lines, table cells.

The whole body sets `font-variant-numeric: tabular-nums`, so every figure is fixed-width at every size and table columns never shift.

### Hierarchy
- **Display** (Condensed 700, 1.75rem, 1.05, 0.01em, caps): screen titles, race detail hero name, driver/team names, ticket round numbers, podium positions.
- **Headline** (Condensed 700, 1.375rem, 1.05, 0.01em, caps): ticket race names, stub values (winner code, time), chart readout, brand mark (0.03em).
- **Title** (Condensed 700, 1.0625rem, 0.08em, caps): section headings ("Drivers", "Hungarian GP Qualifying"), status card titles (0.03em), VOID stamp (0.16em).
- **Numeral** (Condensed 700, 1.0625rem, line-height 1): standings and results positions and points.
- **Body** (Barlow 400, 0.9375rem, 1.4): default text; names in lists at weight 600.
- **Body small** (Barlow, 0.75rem): meta lines, schedule rows, results tables, section links (600).
- **Label** (Condensed 600, 12px, 0.1em, caps): stub labels ("Winner", "Next", "Race"), table headers (0.08em), tags (700, 0.08em).

The rem scale is 0.75 / 0.9375 / 1.0625 / 1.375 / 1.75 / 2.25rem (`--step--1` to `--step-4`).

## Layout

Single column, phone first, max 640px centered. Spacing is a 4-point scale (4, 8, 12, 16, 24, 32px). The shell header is sticky and pads into the top safe area; main content pads 16px (or the safe-area inset, whichever is larger) at the sides and clears the 56px tab bar plus the home indicator plus 32px at the bottom. Section titles sit 32px above and 12px above their content; Home blocks stack at 24px, with 32px before the lead ticket. Calendar tickets stack at 12px. Data is dense: 44px standings rows, 36px schedule rows, 7px results cell padding.

## Elevation & Depth

Flat paper with one soft ambient shadow. Cards, tickets, tables and podium stubs share a single shadow; depth otherwise comes from tonal layers (ground, stock, stub stock).

**Shadow Vocabulary**
- **Card** (`0 1px 2px rgba(15,42,68,0.08), 0 2px 8px rgba(15,42,68,0.06)`; night `0 1px 2px rgba(0,0,0,0.3), 0 2px 8px rgba(0,0,0,0.2)`): every card surface.
- **Ticket hover** (`0 1px 2px rgba(15,42,68,0.1), 0 6px 18px rgba(15,42,68,0.1)`): linked tickets on hover.
- **Next ring** (`0 0 0 2px var(--accent), var(--shadow)`): the next or live ticket's outline.
- **Segment lift** (`0 1px 3px rgba(15,42,68,0.14)`): the selected segmented pill.

Status cards are the exception: a 1px line border and no shadow, so failures read as flat notices rather than content.

## Shapes

Cards and tickets curve gently (10px); smaller surfaces (podium stubs, buttons, season picker, detail photo) use 6px; tags and the VOID stamp 4px; bars and tracks 3px; flags 2px. Ticket perforation is a 2px dashed left border on the stub, with two 14px semicircle notches cut at its top and bottom ends in the ground colour. A punched ticket carries a 12px ground-coloured hole half off its right edge; a podium stub carries the same hole half off its top edge. Icons are authored SVG on a 24px grid at 1.75 stroke with round caps and joins; the Home tab icon is itself a ticket with a stub.

## Components

### Race Ticket (signature)
*A printed admission ticket: main body plus a 92px tear-off stub.* Grid of 1fr and stub, min height 84px, Ticket Stock with a faint security print of concentric rings (Next Blue at 5% in 1px rings every 6px) on the main body. The main body holds a 40px round number column (Display) and the flag, race name (Headline, caps) and meta line (circuit, dates, sprint tag). States:
- **Upcoming:** stub on Stub Stock, label "Race" plus local race time.
- **Completed:** stub label "Winner", team swatch plus three-letter code; a punched half-hole on the stub edge; round number in Ink Muted.
- **Next / Live:** stub filled Next Blue with Next Blue Ink text, perforation tinted, 2px Next Blue ring; live adds a pulsing dot.
- **Cancelled:** main and stub content at 50% opacity, name struck through (2px), round shown as a dash, stub holds the VOID stamp (2.5px Void Red border, 0.16em tracking, rotated −8°) at full strength.
- Linked tickets lift their shadow on hover and scale to 0.99 when pressed.

### Next-Race Ticket
*The whole ticket for what's next.* 112px stub filled Next Blue. The main body lists every session with its local day and time; completed sessions are struck through in Ink Faint, the next or live one is bold Next Blue. The stub carries the countdown (1.625rem, e.g. "20h 30m"), the session it counts to, and a per-day true-time scale: one 6px track per day (Fri, Sat, Sun) with each session drawn as a bar at its real time and duration, the next or live bar in solid Next Blue Ink.

### Race Detail Header
*The race's own ticket, larger.* 168px tall, 88px stub with the round (Display) and the winner, plus the circuit outline at 10% opacity (12% inverted at night) in the main body's corner, text held 72px clear of it.

### Podium Stubs
*Three torn-off stubs.* Three equal columns at 8px gap, Ticket Stock, 6px radius, card shadow, a 12px punch half off the top edge. Position in Display (P1 in Next Blue), name with team swatch, time or gap in 12px Ink Muted.

### Standings Rows (plain)
*A native grouped list.* One card, rows divided by Line Soft hairlines, 44px min height, columns: position (Numeral), movement (Up Green / Down Red with an SVG triangle), 4px team bar, name and team (600 / 12px muted), points (Numeral), chevron. Hover Stub Stock, pressed Line Soft. The leader's position and points take Next Blue.

### Results Table (plain)
*A standard dense table.* One card, Label-styled right-aligned headers with a Line rule, Body small cells with Line Soft dividers, fixed-width numbers. DNF/DNS/DSQ rows show their status in Void Red and grey the name; nothing else is colored.

### Schedule Bars
*Sessions on a true time scale.* Rows of day (Condensed caps), local time, session name, and a 30%-wide 6px track with the session's bar placed by real time. Bars are Ink, completed Ink Faint, next/live Next Blue, cancelled Line. New days get a Line Soft divider.

### Points Chart
*One line, no legend.* Hand-drawn SVG on a card, 2px round-joined line in the gated team colour, Line Soft grid, 10px axis labels, end value labelled directly, dashed crosshair and a polite live readout (Headline value plus meta) on hover or touch.

### Segmented Control
iOS style: 2px-padded Seg Track at 9px radius, items 32px tall at 7px radius, 13px Barlow 600 in Ink Muted; the selected item lifts onto Seg On with Ink text and the segment lift shadow. Transitions 200ms.

### Tab Bar
Fixed bottom, Ticket Blue at 97% opacity with 1.6 saturate and 16px blur, top Shell Line rule, 56px tabs plus the home-indicator inset. Icon over an 11px 600 label in Tab Idle; the active tab turns white and gets a 28 by 3px white band hanging from the top edge.

### Shell Header and Season Picker
Sticky Ticket Blue header with the brand in Condensed caps and a season picker: a native select laid invisibly over a 32px Condensed value with a 1px Shell Line outline and 6px radius; hover tints it white at 6%, focus draws a white 2px outline.

### Status and Skeleton States
Skeleton: a card of 14px Line Soft bars pulsing to 45% opacity over 1.4s. Status card (error, empty season): flat card with a 1px Line border, Title-styled heading, muted body and a primary button. Status note (offline, stale, incomplete data): 12px muted line with an underlined Next Blue retry.

### Buttons, Tags and Links
Primary button: 40px, Next Blue, 6px radius, hover brightness 1.08, pressed scale 0.98, disabled 50%. Sprint tag: 18px Condensed caps 12px in Next Blue on Next Blue Soft. Section links and back: 600 Next Blue with a chevron icon, underline on hover. Focus everywhere: 2px Next Blue outline, 2px offset.

## Do's and Don'ts

### Do:
- **Do** keep the ticket look to races: the next-race card, Calendar tickets, the Race detail header, Home's final-race ticket in the off-season, and the podium stubs.
- **Do** cut notches and punch holes in the Ground colour so they read as holes through the stock in both themes.
- **Do** keep cancelled rounds in place: faded to 50%, struck through, stamped VOID.
- **Do** draw schedules to true time, in the device's local time zone.
- **Do** set every number in tabular figures so columns never shift.
- **Do** gate team colours in the chart at 3:1 against both #ffffff and #132840, falling back to Next Blue.
- **Do** keep motion to state changes at 150 to 200ms on `cubic-bezier(0.16, 1, 0.3, 1)`, and honor reduced motion.

### Don't:
- **Don't** put perforations, notches, punches, stamps or security print inside standings, results or driver/team tables.
- **Don't** use red for anything but VOID and DNF/DNS/DSQ.
- **Don't** add hues beyond the blues, Void Red, the up/down pair and team colours.
- **Don't** go black and red, carbon fibre, or use F1 logos or official branding.
- **Don't** give a chart a legend box or more than one series.
- **Don't** use glyph characters for icons; draw them as 24px, 1.75-stroke SVG.
