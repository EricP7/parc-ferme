---
name: Parc Fermé
description: A phone-first F1 season companion laid out like a race card, with big grey cards, one yellow hero and heavy condensed numbers.
colors:
  ground: "#efeeea"
  top-strip: "#f6f5f2"
  card: "#e4e3de"
  pill-white: "#ffffff"
  pressed: "#d9d8d2"
  track: "#d4d3ce"
  ink: "#121212"
  ink-2: "#7b7a75"
  ink-3: "#aeada8"
  hero-yellow: "#f5c543"
  yellow-ink: "#121212"
  current-orange: "#e8642c"
  orange-text: "#c9521c"
  orange-ink: "#ffffff"
  gain-green: "#1d8a4c"
  loss-red: "#d23c2a"
  dark-ground: "#121211"
  dark-top-strip: "#181817"
  dark-card: "#1f1f1d"
  dark-pill: "#2d2d2a"
  dark-pressed: "#34342f"
  dark-track: "#353531"
  dark-ink: "#f2f1ec"
  dark-ink-2: "#94938d"
  dark-ink-3: "#5f5e59"
  dark-orange: "#f2703a"
  dark-gain-green: "#4cc98a"
  dark-loss-red: "#ff7a6b"
typography:
  giant:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "78px"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  huge:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "64px"
    fontWeight: 900
    lineHeight: 0.86
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  tile-value:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
  mid:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "26px"
    fontWeight: 800
    lineHeight: 1
  header:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "18px"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "0.01em"
  name:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "19px"
    fontWeight: 800
    lineHeight: 1.05
  body:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    lineHeight: 1.3
    fontFeature: "tnum"
  card-label:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.2
  label:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.02em"
  caption:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.03em"
  label-sm:
    fontFamily: "Saira Condensed, Arial Narrow, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    letterSpacing: "0.03em"
rounded:
  card: "14px"
  row: "10px"
  tab: "12px"
  chip: "6px"
  tag: "5px"
  tick: "1px"
  pill: "999px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
components:
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.card}"
  hero-card:
    backgroundColor: "{colors.hero-yellow}"
    textColor: "{colors.yellow-ink}"
    rounded: "{rounded.card}"
    padding: "18px 16px 16px"
  row-lead:
    backgroundColor: "{colors.pill-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.row}"
    height: "46px"
  button-black:
    backgroundColor: "{colors.yellow-ink}"
    textColor: "{colors.pill-white}"
    typography: "{typography.name}"
    rounded: "{rounded.row}"
    height: "48px"
  tab:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.name}"
    rounded: "{rounded.tab}"
    height: "48px"
  tab-active:
    backgroundColor: "{colors.current-orange}"
    textColor: "{colors.orange-ink}"
  pill-black:
    backgroundColor: "{colors.yellow-ink}"
    textColor: "{colors.pill-white}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "2px 12px 2px 10px"
  tile:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.card}"
    padding: "14px 16px 16px"
---

# Design System: Parc Fermé

## Overview

**Creative North Star: "The Race Card"**

Every screen is a stack of big, soft-cornered grey cards on a warm pale ground, read at arm's length like a card handed to a race engineer. One card per screen is yellow: the thing the screen is about. Numbers do the talking, set huge and heavy in a single condensed family, and progress is counted out in segmented tick bars rather than drawn as smooth meters. Orange is reserved for "now": whatever is current, selected or next.

The look is pinned by a reference the user supplied (an F1 race-engineer app: yellow hero card, big condensed numbers, segmented tick bars, warm grey ground) and by the approved mock built from it (`.impeccable/mocks/v4/race-card.html`). It borrows that visual language, not those screens: no F1 marks, and no in-car parts (live speed, gear, attack / defend) because there is no live in-car data. Light is the lead look; dark follows the phone setting with the same structure, and the yellow card stays yellow.

Rejected: the v3 "Pit wall" telemetry look (dark panels with header strips, ruled tables, a monospace data face) is gone. Cards carry no lines, no header strips and no shadows; separation comes from tone and gaps alone.

**Key Characteristics:**
- Grey cards with 14px corners on a warm pale ground; no rules, no shadows.
- One yellow hero card per screen, black text and a black button on it, yellow in both themes.
- Orange means "current" and nothing else.
- Saira Condensed for everything; weight does the hierarchy (900 / 800 / 700).
- Segmented tick bars count rounds, sector times and points.
- Team colour lives only in 4px stripes and chart lines.
- Every number is real; times are local and 24-hour.

## Colors

A warm, almost paper-grey neutral set carrying two loud signals: yellow for the hero, orange for "current".

### Primary
- **Hero Yellow** (#f5c543): the background of the one hero card per screen: the next-race countdown (Home, Calendar), the season card off-season (Home), the championship leader (Standings), the lap record (Race detail), the P1 podium step (Calendar results) and the driver / team header (Driver and Team detail). Text on it is **Yellow Ink** (#121212); empty ticks on it are ink at 16% opacity. The same yellow in dark mode.

### Secondary
- **Current Orange** (#e8642c fill; #f2703a in dark): the current round tick, the selected sector's ticks and its line on the circuit map, the active segmented tab, the next session's stripe in the weekend schedule, and the round number on Race detail. White text on it (#ffffff).
- **Orange Text** (#c9521c light, #f2703a dark): orange as text where contrast needs the deeper tone (selected sector label, schedule flags, retry links, focus ring).

### Neutral
- **Ground** (#efeeea / dark #121211): the page.
- **Top Strip** (#f6f5f2 / dark #181817): the sticky header and the tab-shaped notch under it.
- **Card** (#e4e3de / dark #1f1f1d): every card, tile, inactive tab and the tab bar.
- **Pill White** (#ffffff / dark #2d2d2a): the highlighted row (leader, next round, race win) and the P2 / P3 podium steps.
- **Pressed** (#d9d8d2 / dark #34342f): the pressed state of cards, rows and buttons.
- **Track** (#d4d3ce / dark #353531): empty ticks, tag backgrounds, and the rare chart grid line.
- **Ink / Ink 2 / Ink 3** (#121212, #7b7a75, #aeada8; dark #f2f1ec, #94938d, #5f5e59): values and names; labels and secondary values; positions (P01) and inactive tab-bar items.
- **Gain Green / Loss Red** (#1d8a4c, #d23c2a; dark #4cc98a, #ff7a6b): places gained or lost, live state, cancelled and DNF marks.

### Named Rules
**The One Yellow Rule.** Each screen has exactly one yellow card, and it is the thing the screen is about. If two cards on a screen are yellow, one of them is wrong.

**The Orange Means Now Rule.** Orange marks only what is current, selected or next. It never decorates, never marks a category, and never stands in for a team.

**The Stripe Rule.** Team colour appears only as a 4px stripe beside a name and as a line in a chart. Never a card fill, a text colour or a tint.

## Typography

**Single family:** Saira Condensed (self-hosted, weights 500 to 900), falling back to Arial Narrow. There is no second face and no monospace; tabular figures are on everywhere (`font-variant-numeric: tabular-nums` on `body`), so times and points line up without a mono font.

### Hierarchy
- **Giant** (900, 78px, line-height 0.9, -0.02em): the round number and "race in" figure leading Race detail.
- **Huge** (900, 64px, line-height 0.86, -0.01em, uppercase): hero numbers and names on the yellow card (countdown, leader surname, champion); names clamp from 40px to 64px.
- **Tile Value** (800, 34px, line-height 1): the big number in a grey tile (leader points). The lap record time on yellow is 900, 36px to 52px.
- **Mid** (800, 26px): secondary hero figures (points, race start time, team code).
- **Header** (800, 18px, line-height 0.98, uppercase): the two-line title in the top strip, the season picker, and round names in Calendar rows.
- **Name** (800, 19px, uppercase): driver and team names in rows, tab and button text, row values.
- **Body** (800, 17px): table cells and positions.
- **Card Label** (700, 16px, uppercase): card header titles, header values and links, sector labels.
- **Label** (700, 15px, uppercase, 0.02em): tile titles and labels on the yellow card; in Ink 2 on grey, Yellow Ink on yellow.
- **Caption** (700, 13px, uppercase, 0.03em): table column heads, card notes, schedule flags.
- **Small Label** (700, 12px, uppercase, 0.03em): the team line under a name, the circuit under a round name, team codes.

### Named Rules
**The Weight Ladder Rule.** Hierarchy is weight, not family: huge numbers 900, names and values 800, labels 700 uppercase. Names are always uppercase.

## Layout

Phone first, one column, capped at 640px and centred. The content area pads 16px at the sides (or the safe-area inset when larger), 22px from the header, and clears the 64px tab bar plus 24px at the bottom. Cards stack with a 12px gap (10px on Home); two tiles sit side by side in a two-column pair with a 12px gap. Spacing runs on a 4-point scale (4, 8, 12, 16, 24). Card titles sit 22px in from the card edge, a touch more than the 16px body, so they align with row content inside the pill inset.

**Home fits on one screen.** Next-race card, latest result (top 3) and two leader tiles; nothing on Home scrolls on a phone. Full schedules, charts and lists live on their own screens.

The header is a sticky top strip (64px plus the safe area) with the PF mark (or a back chevron), a two-line title and the season picker; a 180px tab-shaped notch hangs from its bottom centre. The bottom tab bar is fixed: icon over caps label, the active tab in Ink, the others in Ink 3.

## Elevation & Depth

Flat, with tonal layering only. There are no shadows anywhere: depth is Ground, then Card, then Pill White for the one highlighted row. Pressed states darken to Pressed rather than lifting.

### Named Rules
**The No Lines Rule.** Cards have no borders, no header strips and no dividers between rows. The only lines in the system are chart grid lines (Track, 0.6px, dashed) and the chart traces themselves.

## Shapes

Generous, soft corners on everything that holds content: cards and tiles 14px, rows, buttons and podium step tops 10px, segmented tabs 12px, session chips and tags 5px to 6px, the black pill fully round. Tick segments and team stripes are near-square (1px). The PF mark is a 6px-rounded black block skewed -10 degrees. The header notch is a trapezoid cut with `clip-path`.

## Components

### Card
Quiet grey containers that hold everything that is not the hero. Card (#e4e3de) background, 14px corners, no border, overflow hidden. Header: a 700 uppercase label left in Ink 2, and a value or a "FULL >" link right (Ink 2, Ink on hover), 40px minimum height. Linked cards darken to Pressed when tapped.

### Hero Card (signature)
The yellow card: the one thing each screen is about. Hero Yellow background, Yellow Ink text, 14px corners, 18px top and 16px side padding. It carries a label row with a black pill on the right ("R11", "● LIVE"), a Huge figure, a Mid side figure, a tick bar (black ticks on 16% ink, the current one orange), and optionally weekend session chips and a black button. Session chips are equal-width, 6px corners, ink at 16% opacity with 60% ink text; done sessions get a ✓; the next or live session turns black with white text.

### Black Button
Only on yellow. Fixed black (#121212, the same in both themes) background, white 800 19px uppercase text with 0.04em tracking, 10px corners, 48px tall, full width; it shrinks to 98% when pressed.

### Rows and the Lead Pill
Rows sit on the card with no rules. Each row: position (P01) in Ink 3, a 4px team stripe, the NAME in 800 uppercase, an optional small team code, and the value right-aligned in tabular figures. The highlighted row (leader, next session, a race win) is a white pill with 10px corners. Rows that link darken to Pressed when tapped; the whole row is the target.

### Tick Bar (signature)
Segmented progress: one segment per round, per sector share, or per points step. Segments are flex-equal with a 3px gap, 20px tall (8px thin variant with a 2px gap), 1px corners. Empty segments in Track, filled in Ink, the current one in Current Orange. Filled segments drop in one after another (each 16ms after the last).

### Segmented Tabs
Session tabs, Drivers / Teams, Results / Ahead. Equal-width grey pills (Card), 12px corners, 48px tall, 8px apart, 800 19px uppercase; the selected tab is Current Orange with white text. Overflow scrolls sideways with no scrollbar.

### Tiles
Two small grey cards side by side: a label, a name with its stripe, a Tile Value number and a small Ink 2 lead figure.

### Sector Buttons and Circuit Map
S1 to S3 as three buttons, each a label, a 24px 800 time and a 16px tick bar. The pressed sector turns its label Orange Text and its ticks Current Orange, and its stretch of the map line turns Current Orange. The map line is Ink 3 on the card with corner numbers in 800 Ink 2 and an Ink start / finish mark.

### Podium
Finished rounds on the Calendar: P2, P1, P3 as steps with 10px top corners. P1 is the tallest and Hero Yellow; P2 is Pill White; P3 is a step between Pill White and Card.

### Status pill
The black pill: fixed black (#121212 in both themes) background, white 800 label text, a 7px yellow dot (green and pulsing when live), fully round.

### Navigation
Sticky top strip with notch, and a fixed bottom tab bar of three tabs (Home, Standings, Calendar), each a 26px line icon over a 700 14px caps label, 48px minimum height; active in Ink, others Ink 3.

### Motion
One easing (`cubic-bezier(0.16, 1, 0.3, 1)`) and three durations: 120ms for presses and colour changes, 240ms for screen fades and tab colour, 420ms for tick drops and detail slides. Screens fade in; detail screens also slide in 24px from the right. Countdown digits roll up into place when they change. Under Reduce Motion every animation and transition is cut to near zero.

## Do's and Don'ts

### Do:
- **Do** give each screen exactly one Hero Yellow (#f5c543) card, and keep it yellow in dark mode.
- **Do** use Current Orange (#e8642c) only for what is current, selected or next.
- **Do** set every number in Saira Condensed with tabular figures: 900 for hero figures, 800 for names and values, 700 uppercase for labels.
- **Do** mark the one highlighted row as a white pill (#ffffff, 10px corners) and let every other row sit bare on the card.
- **Do** count progress with segmented tick bars (season rounds, sector times, points vs leader).
- **Do** show times in the reader's local time on a 24-hour clock (16:00, not 4 PM).
- **Do** strike through a cancelled round or session, and only a cancelled one.
- **Do** show only real data from the APIs; when there is none, say so in a plain empty line.
- **Do** keep Home to one phone screen with no scrolling.
- **Do** use the motion tokens (one easing; 120, 240, 420ms) and keep everything still under Reduce Motion.

### Don't:
- **Don't** add borders, dividers, header strips or shadows to cards.
- **Don't** use team colour anywhere but a 4px stripe or a chart line.
- **Don't** add a second typeface or a monospace face.
- **Don't** put two yellow cards on one screen, or use orange as decoration.
- **Don't** show placeholder, sample or estimated numbers as if they were real.
- **Don't** use line-through for anything but cancelled.
