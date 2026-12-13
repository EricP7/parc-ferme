# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript, client-side only, shipped as an installable PWA
(iPhone home screen). Static deploy on Vercel. No backend. See PLAN.md §4–5.

## Users

- **Primary:** the owner, a knowledgeable F1 fan, on their iPhone.
  - **Quick checks** (10–30 s) any day of the week: who won, the current standings, when the next race is.
  - **Race weekends:** more frequent and longer use, checking session times and results as they come in.
- **Secondary:** a few friends who also follow F1 and are given the link. The app must make sense to
  them without explanation, but it is not designed around them.

## Product Purpose

A clean, fast, personal F1 app for standings, the calendar and results, with session times in local time.
It exists because the official F1 app is cluttered and the owner dislikes its redesign (they found
the older app much better). It is also a personal project the owner enjoys building and owning.

Success: opening the app answers the question at hand (standings, next session, last result)
straight away, without wading through news, video or promos.

## Positioning

Data only, with nothing between the user and the answer: no news feed, video, ads, upsells
or accounts. Built by one fan for their own use, so every screen earns its place.
It is not trying to compete on live timing or content.

## Operating Context

- Used one-handed on an iPhone, launched from the home screen as a standalone web app.
- Use spikes around race weekends (Fri–Sun, sessions in many time zones).
- Must work offline or on a poor connection for anything already loaded.

## Capabilities and Constraints

- **Data:** OpenF1 public API (2023 onwards, no auth, 3 requests/s rate limit). The current season is the default
  and past seasons are browsable. Older seasons may have incomplete data, so show what exists.
- **In scope:** Home (next race, latest podium, top 3 drivers/teams), Standings (drivers | teams),
  Calendar, Race detail (schedule + Race / Sprint / Qualifying / Sprint Quali results),
  Driver and Team detail (incl. points over the season).
- **Out of scope for now:** live timing, notifications, accounts, news/media.
- **Terminology:** standard F1 vocabulary is fine and expected (DNF, DNS, DSQ, Q1/Q2/Q3, Sprint Quali,
  gap to leader, round, meeting). No explanatory hints needed.
- **Times:** always shown in the device's local time zone.
- **Data gaps:** no driver nationality flags (country code is null), no team logos. Team colour comes from the API.
- **Personal, non-commercial use only.**

## Brand Commitments

- Name: **Parc Fermé** (fallback: Slipstream). Home-screen label "Parc Fermé".
- **No F1 logos or official branding.**
- Stated reference point: the owner preferred the *older* official F1 app to the current redesign.
  This records a preference only; the visual direction is still to be decided in shape/new-work.
- App icon: undecided.

## Evidence on Hand

- Real data via OpenF1 (calendar, sessions, results, championship standings, driver headshots,
  circuit images, country flags for meetings, team colours).
- No testimonials, metrics or press, and none should be invented.

## Product Principles

1. **Answer first.** The most likely question on each screen is answered without a tap.
2. **Nothing that isn't data.** No feeds, promos or filler. Every element must serve standings, schedule or results.
3. **Fast and dependable.** Cached data shows instantly. The app works offline and degrades gracefully when data is missing.
4. **Speak fan.** Use F1 terminology and do not over-explain.
5. **Local by default.** Times, dates and "next" are always relative to the user's own time and place.
