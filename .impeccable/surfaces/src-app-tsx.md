---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface brief: Parc Fermé app (all screens)

- Scope: whole app shell + Home, Standings, Calendar, Race detail, Driver/Team detail. Phone-first PWA.
- Mode: Operate.
- Audience/job: knowledgeable fan on iPhone; 10–30 s checks, heavier on race weekends. See PRODUCT.md.
- Proof: real OpenF1 data only; no invented claims.
- Constraints: no F1 branding; light + dark (navy night); standard iOS-like controls; offline-tolerant.
- Full agreed brief: PLAN.md §6.1. Chosen sketch: .impeccable/mocks/decision/assigned.html.

## Direction contract

- **THESIS:** Every race is a ticket: the season reads as a strip of race tickets: the next one whole, finished ones punched with the winner, cancelled ones stamped VOID. Refuses the black-and-red, carbon-fibre F1 app default.
- **OWN-WORLD:** Deep ticket-blue shell (#0f2a44) over pale blue-grey ground, white ticket stock with faint security-print guilloche, perforated stub edges, punch holes and a red VOID stamp; Barlow Condensed caps with tabular figures; team colours are the only other hues. Dark: navy night of the same stock.
- **STORY:** The fan opens the app and instantly knows what's next and when (local time), or what just happened; taps through to standings or a race without hunting.
- **FIRST VIEWPORT:** Blue header (name + season picker), next-race ticket with stub (countdown + true-time-scale schedule), latest podium as three punched stubs, top-3 drivers list; native bottom tab bar (Home · Standings · Calendar).
- **FORM:** Grounded direction 5 of 7 (Grand Prix ticket & paddock pass); seed:e93ab807cd12809d.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
