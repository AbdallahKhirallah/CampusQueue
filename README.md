# CampusQueue · Version 3

Mobile-first web app for Concordia students: *Can I get this done before my next class?*
Built from the Phase 2 high-fidelity prototype (Output C, SOEN 357, Team 180) with React, TypeScript, Vite, Tailwind CSS and Lucide icons. No backend and no database: all data is simulated sample data (see [SIMULATED.md](SIMULATED.md)).

- Version 1: tag `v1.0`. Version 2: tag `v2.0`. Version 3: tag `v3.0`. Changes and the finding behind each one: [CHANGELOG.md](CHANGELOG.md).
- Checks run on Version 3: [TESTING_READINESS.md](TESTING_READINESS.md).

## Run it

Needs Node.js 22.18 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

**Test link for participant sessions** (same as Rounds 1 and 2, values identical on every load):

- `http://localhost:5173/?preset=TEAM&paused=1`: Tuesday 12:50 PM, from JMSB ground floor, To = CL, no time set, clock paused.
- `http://localhost:5173/?time=12:50&day=2`: same clock, running. Values still do not change (test session).

Open the link in a new private window for each participant, so no saved route or language from the last session carries over.

To test on a phone, connect it to the same Wi-Fi as the computer and open the **Network** URL that Vite prints. On a desktop browser the app is shown in a phone-sized frame.

Other scripts: `npm test` (calculation unit tests), `npm run build`, `npm run lint`, `npm run preview`.

### Demo presets

Add `?preset=KEY&paused=1`: `T1`, `T2`, `T3`, `TEAM`, `B20`, `B19`, `B14`, `BCLOSE`, `ADV`, `ADVOK`, `STALE`. They can also be chosen in **Demo controls** at the bottom of Home. `&speed=10` runs a live clock 10× faster.

## Screens

| Screen | What works |
| --- | --- |
| **Home** | SGW/Loyola; 15/30/45 min chips; time dialog (class start time **or** minutes, with live conversion); "Your route" card (From building and any of its floors, To building); search; categories; verdict badges (icon + word + colour); refresh; settings (EN/FR, default campus); saved visits (collapsed), each removable from the list with Undo. |
| **Result** | Verdict with its meaning in words and the worst (or best) case defined; **Try instead** with better options only (Uncertain → Fits; Doesn't fit → Fits, then "Might fit"; none when the visit fits); time breakdown; **How this is calculated** with this trip's numbers, source, age, a day-to-day variation note, recent student reports (sample data) and the simulated-data note; report the actual wait; save the visit. |
| **Shuttle** | Next departures with on time / delayed, full simulated schedule, simulated tracker. |
| **Maps** | OpenStreetMap with service pins by verdict, main campus buildings as labelled grey landmarks, a Destination list with services and buildings, route line and numbered walking directions. |

## How a fit is calculated (unchanged since Version 1)

Only the "Try instead" rule changed in Version 3 (see CHANGELOG, R2-01).

`best = walk there (+1 min if not on the ground floor) + shortest wait + service + walk to next class`; the worst case uses the longest wait and service time. Totals are rounded up.

- **Fits**: the worst case ≤ time available.
- **Uncertain**: only the best case fits.
- **Doesn't fit**: even the best case is too long, or the service is closed when you arrive.

Code: `src/lib/estimate.ts` (pure functions, tested in `tests/estimate.test.ts`). All wording is in `src/lib/i18n.ts` (EN and FR).

## Project structure

```
src/
  data/        sample buildings (with floors), services, walking times, shuttle
  lib/         calculation, messages (EN/FR), clock and presets, directions, shuttle
  state/       app context (campus, time, route, estimates, settings, saved visits)
  components/  UI parts (time dialog, route card, verdict badge, sheets, map…)
  pages/       Home, Result, Shuttle, Maps
docs/iteration-1/   Round 1 findings (input for Version 2) and before/after notes
docs/iteration-2/   Round 2 findings (input for Version 3) and before/after notes
```
