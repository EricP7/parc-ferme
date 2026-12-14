---
name: Parc Fermé
description: A phone-first F1 season companion read like a team's pit-wall telemetry screen.
colors:
  ground: "#111318"
  well: "#0c0e13"
  panel: "#1a1b21"
  panel-head: "#1e2025"
  raise: "#282a2f"
  track: "#33353a"
  rule: "#34373f"
  ink: "#e2e2e9"
  ink-2: "#aaabb1"
  ink-3: "#8f9097"
  amber: "#ffba43"
  amber-ink: "#432c00"
  live-green: "#22c55e"
  down-red: "#ff6b5e"
  podium-silver: "#c0c6ce"
  podium-bronze: "#cd7f32"
  sector-1: "#22c55e"
  sector-2: "#ffba43"
  sector-3: "#d25afd"
  light-ground: "#f9f9ff"
  light-well: "#ffffff"
  light-panel: "#f3f3fa"
  light-panel-head: "#ededf4"
  light-raise: "#e8e7ef"
  light-track: "#e2e2e9"
  light-rule: "#c6c6cd"
  light-ink: "#1a1b21"
  light-ink-2: "#45474c"
  light-ink-3: "#75777d"
  light-amber: "#805600"
  light-amber-fill: "#ffb000"
  light-amber-ink: "#3b2700"
  light-live-green: "#16a34a"
  light-up-green: "#15803d"
  light-down-red: "#ba1a1a"
  light-podium-silver: "#8e959e"
  light-podium-bronze: "#b06a22"
  light-sector-1: "#16a34a"
  light-sector-2: "#e09b00"
  light-sector-3: "#a63fd6"
typography:
  display:
    fontFamily: "Metrophobic, Geist, sans-serif"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: "32px"
    letterSpacing: "-0.25px"
  title:
    fontFamily: "Geist, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: "20px"
  body:
    fontFamily: "Geist, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.43
  body-sm:
    fontFamily: "Geist, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  label:
    fontFamily: "Geist, -apple-system, BlinkMacSystemFont, Helvetica Neue, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "16px"
    letterSpacing: "0.08em"
  mono-lg:
    fontFamily: "Geist Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: "26px"
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  mono-md:
    fontFamily: "Geist Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "14px"
    fontWeight: 500
    fontFeature: "tnum"
  mono-sm:
    fontFamily: "Geist Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
    fontFeature: "tnum"
  mono-xs:
    fontFamily: "Geist Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "11px"
    fontWeight: 500
    fontFeature: "tnum"
rounded:
  sm: "2px"
  md: "4px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
components:
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  panel-head:
    backgroundColor: "{colors.panel-head}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    padding: "8px 12px"
    height: "36px"
  panel-accent-head:
    backgroundColor: "{colors.panel-head}"
    textColor: "{colors.amber}"
    typography: "{typography.label}"
  table-head:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    padding: "8px 12px"
  table-row:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    padding: "8px 12px"
  table-row-lead:
    backgroundColor: "{colors.well}"
    textColor: "{colors.amber}"
  tab:
    backgroundColor: "{colors.panel-head}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    height: "44px"
  tab-selected:
    backgroundColor: "{colors.panel-head}"
    textColor: "{colors.amber}"
  tabbar-tab:
    backgroundColor: "{colors.panel-head}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    height: "60px"
  tabbar-tab-active:
    textColor: "{colors.amber}"
  button:
    backgroundColor: "transparent"
    textColor: "{colors.amber}"
    typography: "{typography.mono-sm}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  button-hover:
    backgroundColor: "{colors.panel-head}"
  tag:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.sm}"
    padding: "0 5px"
    height: "16px"
  team-stripe:
    width: "4px"
    height: "12px"
  points-bar:
    backgroundColor: "{colors.track}"
    height: "4px"
  podium-step:
    backgroundColor: "{colors.panel-head}"
    rounded: "{rounded.md}"
    padding: "8px 8px 12px"
---

# Design System: Parc Fermé

## Overview

**Creative North Star: "The Pit Wall"**

Parc Fermé reads like the engineering screen a team watches from the pit wall: dark modules with a header strip, thin 1px rules, a ruled table under every heading, and every number set in monospace so columns of times and gaps line up like timing data. The look is pinned by the user's own Google Stitch mockups (`mockups/stitch_f1_pit_wall_telemetry/`); it replaced the v2 "Pit board" look, which felt plain.

Colour carries meaning, never mood. The ground is near-black blue-grey and ink is cool white; one amber marks what is next, now, selected, or leading. Team colours appear only as data channels, the way telemetry traces are coloured by car. Sectors use the colours of F1 timing. Dark is the lead look; light follows the phone setting with the same structure built from the mockups' light tokens, with amber deepened for contrast.

Everything on screen is real: every chart and number is drawn from the APIs, and nothing is placeholder data dressed as telemetry.

**Key Characteristics:**
- Bordered panels with a header strip: uppercase label left, mono value right.
- Ruled tables with a dark well header row; the leading row sits on the well with amber position.
- Geist for words, Geist Mono for every number, Metrophobic only for race and driver names.
- One amber for next / now / selected / leader; team colour only as 4px stripes, bars and trace lines.
- Flat: 1px rules and tonal surfaces, no shadows, 4px corners.

## Colors

A cool, near-black instrument palette with a single amber signal and data-only colour for teams and sectors.

### Primary
- **Signal Amber** (#ffba43; light #805600 as text, #ffb000 as fill): the countdown, the next round (amber-outlined panel, its header value, the progress segment), the active tab and tab-bar tab, the race row of the schedule when it is next or live, P1 position and points in results, the leader's position in standings, the lap record value, and the P1 podium edge. Text on an amber fill uses **Amber Ink** (#432c00; light #3b2700).

### Neutral
- **Ground** (#111318; light #f9f9ff): the page.
- **Well** (#0c0e13; light #ffffff): table header rows, chart wells, map wells, the leading row's background, the podium floor.
- **Panel** (#1a1b21; light #f3f3fa): panel body.
- **Panel Head** (#1e2025; light #ededf4): panel header strips, the app header, tab bars, row hover.
- **Raise** (#282a2f; light #e8e7ef): pressed rows and controls.
- **Track** (#33353a; light #e2e2e9): empty bar tracks, skeleton rows.
- **Rule** (#34373f; light #c6c6cd): every 1px border and divider.
- **Ink / Ink 2 / Ink 3** (#e2e2e9 / #aaabb1 / #8f9097; light #1a1b21 / #45474c / #75777d): primary text; labels, codes and secondary values; completed or cancelled rows.

### Data colours
- **Live Green** (#22c55e; light #16a34a): the live dot and places gained (light #15803d for gains).
- **Down Red** (#ff6b5e; light #ba1a1a): places lost, retirements, cancelled notes, the error card's edge.
- **Sector 1 / 2 / 3** (#22c55e / #ffba43 / #d25afd; light #16a34a / #e09b00 / #a63fd6): circuit-map sectors and sector buttons only.
- **Podium Silver / Bronze** (#c0c6ce / #cd7f32; light #8e959e / #b06a22): top edge of the P2 and P3 podium steps.
- **Team colour** (from the API, `--team`): stripes, points bars, podium marks and chart lines.

### Named Rules
**The Amber Means Now Rule.** Amber is reserved for next / now / selected / leader: the countdown, the next round, the active tab, the schedule's race row when it is next, P1 position and points in results, the leader's position, the lap record value, the P1 podium edge, and a panel header's status value where the mockups put it (the season's done / total, the points trace's round range or FINAL, the season panel's COMPLETE). Never decoration.

**The Data Channel Rule.** Team colours appear only as 4px data-channel stripes, points bars and trace lines; never as text, fills of panels, or backgrounds.

**The Timing Sectors Rule.** Sectors use F1-timing hues (S1 green, S2 amber, S3 purple) and those hues mean sectors only on the circuit map.

## Typography

**Text Font:** Geist (with -apple-system, Helvetica Neue fallbacks), a neutral grotesk for names and labels.
**Number Font:** Geist Mono (with SF Mono, Menlo fallbacks), tabular figures, for every time, gap, point, date, round and count.
**Name Font:** Metrophobic, used only for the race name and driver/team name in a header panel.

### Hierarchy
- **Display** (Metrophobic 400, 28px, 32px line, -0.25px): race name on Home and Race detail, driver/team name in detail headers.
- **Title** (Geist 600, 15px, 20px line): round names on calendar cards, the next race row, champions.
- **Body** (Geist 400, 14px, 1.43): driver names in standings, calendar rows.
- **Body Small** (Geist 400, 13px, 18px line): table cells, circuit and team sub-lines.
- **Label** (Geist 600, 12px, 16px line, 0.08em, uppercase): panel header labels, table headers, tabs, tab-bar labels, the brand, the back link.
- **Mono Large** (Geist Mono 600, 22px, 26px line, -0.02em): stat values in detail sheets.
- **Mono Medium** (Geist Mono 500, 14px): readout values (race local time, countdown), standings points (600).
- **Mono Small** (Geist Mono 500, 12px, 16px line): table numbers, positions, panel header values, chart legends.
- **Mono Extra Small** (Geist Mono 500, 11px): chart axis ticks and the places-gained count beside a position; nothing longer.

### Named Rules
**The Mono Numbers Rule.** Every number is set in Geist Mono at weight 500 (600 for headline points and stat values). No number is set in Geist.

**The 24-Hour Rule.** Times use the 24-hour clock in the reader's local time (`hourCycle: 'h23'`, no time zone override).

## Layout

Single column, phone-first, capped at 640px and centred. Screen gutters are 12px (or the safe-area inset when larger); panels stack with an 8px gap. Spacing follows a 4-point scale (4 / 8 / 12 / 16 / 24px); panel headers and table cells pad 8px by 12px, panel bodies 12px. The header is a sticky strip at the top (extends under the status bar); the tab bar is fixed at the bottom, 60px plus the safe-area inset, and the main column pads 24px past it. Tap targets are at least 44px for tabs and 36px for buttons and links. Detail sheets split into 2 or 4 ruled columns; the next-race panel splits 7fr / 5fr between text and the sector map.

## Elevation & Depth

Flat. There are no shadows; depth is tonal, from Well (darkest, recessed) through Ground, Panel and Panel Head to Raise (pressed). Every edge is a 1px Rule. The only `box-shadow` is a 1px rule ring around flag images (`0 0 0 1px var(--rule)`), which acts as a border.

**The Recessed Well Rule.** Data surfaces (table headers, charts, maps, the leading row, the podium floor) sit lower than the panel, never higher.

## Shapes

Small, square corners: 4px on panels, buttons, the season picker and podium steps (top corners only); 2px on tags, sector buttons, map wells, progress segments and focus outlines. Bars, stripes and table rows are square. The only round forms are the 8px status dots. Podium marks skew -12deg as the one dynamic gesture.

## Components

### Panel
The module everything lives in. Panel background, 1px Rule border, 4px corners, clipped. The header strip (Panel Head, min 36px, 8px 12px, bottom rule) carries a Label on the left and a Mono Small value or an uppercase mono link ("FULL RESULT >") on the right. The accent variant (next or live round) swaps the border and header label to amber. An optional note row sits under a top rule in Mono Small Ink 3.

### Ruled table
Well header row of Labels, body cells at 8px 12px with a 1px rule between rows, numbers right-aligned in Mono Small 500. The leading row sits on the Well with amber position. Linked rows are whole-row targets: hover Panel Head, pressed Raise (80ms linear).

### Driver / team cell
A 4px x 12px team stripe, the name in Ink, the three-letter code in Ink 2. In standings a 4px points bar on Track sits under the name; places gained or lost sit inline beside the position in green or red with a 10px triangle.

### Tabs
Underline tabs on a Panel Head strip, min 44px tall, Labels in Ink 2. Selected: amber text and a 2px amber underline. Used for session tabs (FP1 to Race) and Drivers / Constructors.

### Tab bar and header
Bottom tab bar: icon over Label, Ink 2; the active tab turns amber with a 2px amber line on top. Header: Panel Head strip with a status dot and "PARC FERMÉ" as a Label, the season picker (mono value, 1px rule, 4px corners) on the right. The dot is Ink 3 at 60% opacity, and green with a slow pulse only while a session is live.

### Readouts and data sheets
Label over value, ruled above or between cells. Readout values in Mono Medium 500; detail sheet values in Mono Large 600.

### Charts
Lap-time trace and points trace on a Well: team-colour lines (dashed when two drivers share a team), dashed 0.6px Rule gridlines, 11px mono axis labels, a legend of 4px channels with mono values, a crosshair in Ink 2 on touch.

### Circuit map
Track drawn from the API on a Well, the three sectors stroked in sector colours (3px, 5px when selected), corner numbers in mono, sector buttons (min 48 x 32px, 2px corners) that take their sector colour as a border when pressed, and a ruled 2-column data sheet (length, laps, lap record in amber, holder).

### Podium
P2 / P1 / P3 as stepped blocks on a Well: Panel Head steps with 4px top corners and a 2px top edge (silver, amber for P1, bronze); P1 is tallest with its time in amber, the others show the gap. Skewed team-colour marks count the position.

### Season progress
Three-part bar of 8px segments with 4px gaps: done in Ink 2, next in amber, to go on Track; mono labels underneath.

### Button and status
The button is an amber outline (1px, 4px corners, min 36px) with mono uppercase text; hover Panel Head, pressed Raise, disabled at 50%. The error card is a panel with a 2px Down Red left edge; skeletons are Track rows pulsing at 1.4s.

## Do's and Don'ts

### Do:
- **Do** set every number in Geist Mono at 500, and headline points and stat values at 600.
- **Do** keep amber (#ffba43 dark, #805600 light) for the countdown, the next round, the active tab, the next race row, P1 in results, the leader's position, the lap record and the P1 podium edge.
- **Do** show team colour as a 4px stripe, a 4px bar or a trace line.
- **Do** colour sectors S1 green, S2 amber, S3 purple, on the circuit map only.
- **Do** draw every chart from API data; show a skeleton or an empty note while waiting.
- **Do** show times on the 24-hour clock in the reader's local time.
- **Do** strike through a cancelled round or session and keep it in place, with the reason in Down Red.
- **Do** separate with 1px Rule lines and tonal surfaces, at 4px or 2px corners.

### Don't:
- **Don't** use amber as decoration, a heading colour, or a brand accent.
- **Don't** use team colour for text, panel fills or backgrounds.
- **Don't** add shadows or glows; depth is tonal.
- **Don't** use strike-through for anything but cancelled.
- **Don't** make the header dot green unless a session is live.
- **Don't** invent or interpolate data for a chart, or show placeholder numbers as real.
- **Don't** set Metrophobic for anything but the race or driver/team name in a header.
