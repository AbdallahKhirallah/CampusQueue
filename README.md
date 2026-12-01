# CampusQueue · Version 4 (final)

CampusQueue is a mobile-first website for Concordia students that answers one question: *can I get this campus service done before my next class?* Pick how much time you have and where you are going. Each service (food, Birks Student Service Centre, academic advisor, Health Services) then shows **Fits**, **Uncertain: might fit** or **Doesn't fit**, with the full time breakdown behind it.

- Built for SOEN 357 (Team 180) from the Phase 2 high-fidelity prototype, with React, TypeScript, Vite, Tailwind CSS and Lucide icons.
- No backend and no database. **All waits, estimates, reports and shuttle data are simulated sample data** ([SIMULATED.md](SIMULATED.md)). Nothing is live.
- Changes per version and the finding behind each: [CHANGELOG.md](CHANGELOG.md). Final checks: [FINAL_VERIFICATION.md](FINAL_VERIFICATION.md). Retest notes: [TESTING_READINESS.md](TESTING_READINESS.md).

## Run it

You need **Node.js 22.18 or newer** (includes npm). Download it from https://nodejs.org (LTS) and check with `node -v`.

Open a terminal in the project folder (the one with `package.json`), then:

**macOS / Linux** (Terminal):

```bash
npm install
npm run dev
```

**Windows** (PowerShell or Command Prompt):

```bat
npm install
npm run dev
```

Then open **http://localhost:5173** in a browser. Stop the server with Ctrl+C.

The commands are the same on all three systems. On Windows, if PowerShell blocks `npm` ("running scripts is disabled"), use Command Prompt, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.

**Production build** (static files in `dist/`, served locally):

```bash
npm run build
npm run preview      # http://localhost:4173
```

On a desktop browser the app is shown in a phone-sized frame. To use it on a phone, connect the phone to the same Wi-Fi and open the **Network** URL that `npm run dev` prints.

## Sample inputs for the essential tasks

Open each link in a new private window, so no saved route, language or saved visits carry over. All test links are deterministic: the same values on every load and Refresh. Do not reload a result page during a session (the address no longer has the test link); open the link again instead.

| Scenario | Link | What it sets |
|---|---|---|
| **Scenario A** (Rounds 1–2) | `http://localhost:5173/?preset=TEAM&paused=1` | Tuesday 12:50 PM, From JMSB ground floor, To CL Building, no time set, clock paused |
| Scenario A, time link | `http://localhost:5173/?time=12:50&day=2` | Same clock, running (values still fixed) |
| **Scenario B** (Round 3, final retest) | `http://localhost:5173/?preset=ADVOK&paused=1` | Tuesday 2:00 PM, From Hall Building ground floor, To Hall Building, 60 min, paused |
| Scenario B, time link | `http://localhost:5173/?time=14:00&day=2&paused=1` | Tuesday 2:00 PM, paused (route from the last session) |
| T1 | `http://localhost:5173/?preset=T1&paused=1` | Tuesday 1:00 PM, JMSB → CL, no time set (choose 30 min: Birks 15/20 Fits) |
| T2 | `http://localhost:5173/?preset=T2&paused=1` | Tuesday 12:10 PM, JMSB → Hall, 20 min (Tim Hortons 14/25 Uncertain: might fit) |

Other presets: `T3`, `B20`, `B19`, `B14` (Birks at the boundaries), `BCLOSE` (Birks closing), `ADV` (advisor closed on Wednesday), `STALE` (75-minute-old estimate). Use them as `?preset=KEY&paused=1`.

**Demo controls:** scroll to the bottom of Home and open **Demo controls** (keyboard: Tab to it, then Enter). It shows the demo clock ("Demo clock: Tuesday, 2:00 PM"), lets you switch scenarios, and can force a refresh failure (M12), a report failure (M19) or an old estimate (M14). The failure boxes stay on until you untick them.

URL options: `time=HH:MM` (also 14h00, 1400, 2pm), `day=0–6` (0 = Sunday; day names also work), `paused=1` stops the clock, `speed=10` runs it 10× faster. An explicit `time`/`day` wins over a preset's clock.

## Tests

```bash
npm test         # calculation and time-link unit tests (node --test, 37 tests)
npm run lint
npm run build    # type-check + production build
```

The browser checks used for the final verification are in `Phase3_Docs/V4_evidence/` (not in this repository).

## Deploy as a public link

`npm run build` produces a static site in `dist/` that works at the root of a domain. `npm run build:subpath` builds for the sub-path `/CampusQueue/` (GitHub Pages) and adds `404.html`, so links to inner pages and reloads work. Nothing is deployed by this repository; pick one host:

- **Vercel:** import the GitHub repository at vercel.com. Framework "Vite", build command `npm run build`, output `dist`. `vercel.json` already sends every path to `index.html`.
- **Netlify:** "Add new site" → import the repository. Build command `npm run build`, publish directory `dist`. `public/_redirects` handles inner pages. Or drag the `dist/` folder onto app.netlify.com/drop.
- **GitHub Pages:** run `npm run build:subpath` and publish the contents of `dist/` to a `gh-pages` branch (for example `npx gh-pages -d dist`). In the repository settings, Pages → source `gh-pages`. The site is then at `https://<user>.github.io/CampusQueue/`. For another repository name, change `/CampusQueue/` in the `build:subpath` script.

Then use the public address in place of `http://localhost:5173` in the test links, e.g. `https://<your-site>/?preset=ADVOK&paused=1`.

## Screens

| Screen | What works |
| --- | --- |
| **Home** | SGW/Loyola; 15/30/45 min chips; time dialog (class start time **or** minutes, with live conversion); "Your route" card (From building and floor, To building); search; categories; verdict badges (icon + word + colour); refresh; settings (EN/FR, default campus); "Saved (N)" shortcut; saved visits (collapsed), each removable with Undo. |
| **Result** | Save button next to the name; verdict with its meaning (Uncertain shows the wait threshold and both outcomes); Try instead (better verdicts only); time breakdown with the worst case as an explicit sum; About this estimate (source, age, simulated-data note); expandable "How this is calculated", "Wait times vary from day to day" and "Recent student reports (sample data)"; report the actual wait; save the visit. |
| **Shuttle** | Next departures with on time / delayed, full simulated schedule, simulated tracker. |
| **Maps** | OpenStreetMap with service pins by verdict, campus buildings as labelled landmarks, a destination list (services and buildings), route line and numbered walking directions. |

## How a fit is calculated (unchanged since Version 1)

`best = walk there (+1 min if not on the ground floor) + shortest wait + service + walk to next class`. The worst case uses the longest wait and service time. Totals are rounded up.

- **Fits**: the worst case ≤ time available.
- **Uncertain: might fit**: only the best case fits. It fits only if the wait is X min or less, with X = available − walk there − longest service − walk to class, rounded down.
- **Doesn't fit**: even the best case is too long, or the service is closed when you arrive.

Code: `src/lib/estimate.ts` (pure functions, tested in `tests/estimate.test.ts`). All wording is in `src/lib/i18n.ts` (EN and FR).

## Known issues

Listed in full in [FINAL_VERIFICATION.md](FINAL_VERIFICATION.md), "Unresolved issues":

- The targeted participant retest of Tasks 2 and 4 (V4-11) has not been run.
- The time dialog does not keep keyboard focus inside it.
- The Demo controls failure boxes stay on until unticked.
- Reloading a page reached by an in-app link drops the test link.
- The custom-time chip is 36 px high.
- All data is simulated.

## Project structure

```
src/
  data/        sample buildings (with floors), services, walking times, shuttle
  lib/         calculation, messages (EN/FR), demo clock and URL parsing, presets, directions
  state/       app context (campus, time, route, estimates, settings, saved visits)
  components/  UI parts (time dialog, route card, verdict badge, sections, map…)
  pages/       Home, Result, Shuttle, Maps
tests/         unit tests (calculation, time link)
public/        favicon, Netlify redirects
docs/iteration-1/   Round 1 findings (input for Version 2) and before/after notes
docs/iteration-2/   Round 2 findings (input for Version 3) and before/after notes
docs/iteration-3/   Round 3 findings (input for Version 4) and before/after notes
CampusQueue_ClaudeCode_Input/   the team's input package (spec, data, screens)
versions/      local zip copies of Versions 1–4 (not in git)
```

## All versions

| Version | Tag | What it is | Tested in |
|---|---|---|---|
| Version 1 | `v1.0` | First website from the Phase 2 prototype | Round 1 (P1–P5, Scenario A) |
| Version 2 | `v2.0` | Round 1 revisions R1-01 to R1-09 | Round 2 (P6–P9, Scenario A) |
| Version 3 | `v3.0` | Round 2 revisions R2-01 to R2-04, Loyola buildings, buildings as Maps destinations | Round 3 (P10–P12, Scenario B) |
| Version 4 (final) | `v4.0` | Round 3 revisions R3-01 to R3-05 | Final verification ([FINAL_VERIFICATION.md](FINAL_VERIFICATION.md)) |

To run any version from git (needs the tags; run `git fetch --tags` first):

```bash
git checkout v2.0        # or v1.0, v3.0, v4.0
npm install
npm run dev
git checkout main        # back to the latest
```

Or unzip `versions/CampusQueue_vN.zip` (the team's local copies, not pushed to GitHub), open a terminal in the unzipped folder and run `npm install` then `npm run dev`. All four versions use the same commands and port.
