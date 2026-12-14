---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface brief: Parc Fermé app (all screens), version 2

- Scope: whole app shell + Home, Standings, Calendar, Race detail, Driver/Team detail. Phone-first PWA.
- Mode: Operate.
- Audience/job: knowledgeable fan on iPhone; 10–30 s checks, heavier on race weekends. See PRODUCT.md.
- Proof: real OpenF1 data (+ MultiViewer circuit outlines, hand-kept fan names and lap records); no invented claims.
- Constraints: no F1 branding; light + dark; standard iOS-like controls; offline-tolerant. Not gamey (no fake telemetry), not the official app (no black-and-red).
- Keeps: three tabs, Home adapting to the weekend, true-time schedule, points chart.
- Full agreed brief: PLAN.md §9. Chosen sketch: .impeccable/mocks/decision/model-pick.html. Replaces the Race ticket world (v1 mocks in .impeccable/mocks/v1-decision/).

## Direction contract

- **THESIS:** Every key fact is a plate on the pit board: big slotted numerals, one fact per plate, read at a glance like a driver passing the pit wall. Refuses the gamey F1 concept app (fake telemetry, mode buttons) and the official app's black-and-red.
- **OWN-WORLD:** Matte black board panels with a slot frame; white enamel numeral plates; yellow plates only for next / now / selected (countdown, fresh P1, active tab, chart line); team colours as small separate tabs. Condensed signage display (Big Shoulders Display) for plates, numerals and headings; Archivo for names and text; all figures tabular; thin rules. Light: black boards on pale pit-wall grey. Dark: board black ground.
- **STORY:** The fan opens the app and reads the next race off the board (round, race time, countdown) in one glance, sees fresh results as P-plates, then taps through to standings, a race (circuit map with sectors, fan name, lap record) or a driver.
- **FIRST VIEWPORT:** Header (brand + season picker); next-race board: name + circuit fan name, plate rows RND / RACE / IN with the yellow countdown plate, weekend sessions line; fresh result P-plates (P1 yellow) when a session just ended; drivers top 3; native bottom tab bar (Home · Standings · Calendar), yellow active.
- **FORM:** Grounded direction 1 of 7 (pit board; the IMPECCABLE'S PICK card, chosen by the user over the assigned race programme); seed:7447536d04c16614.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
