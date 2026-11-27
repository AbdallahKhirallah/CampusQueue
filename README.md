# CampusQueue · Version 1

CampusQueue tells a Concordia student whether a campus service visit (Birks, food, advising, Health Services) fits in the free time before their next class. It adds up walk + wait + service + walk to class and judges by the **worst case**.

This is **Version 1** of the SOEN 357 Phase 3 website (Team 180). It implements the final high-fidelity prototype (Output C, with the C.1 fixes) from `CampusQueue_ClaudeCode_Input/01_SPEC.md`. It is a static site: plain HTML, CSS and JavaScript ES modules, with no build step, no backend, no frameworks and no external requests. It works offline.

## Run it

You need Python 3 (or Node.js). From this folder:

| OS | Command |
|---|---|
| macOS / Linux | `python3 -m http.server 8000` |
| Windows (PowerShell) | `py -m http.server 8000` |
| Any OS with Node.js | `npx serve -l 8000` |

Then open **http://localhost:8000** (on a phone on the same Wi-Fi: `http://<your computer's IP>:8000`).
Opening `index.html` directly from the file system does not work, because browsers block loading the JSON data from `file://`.

## Demo controls and task scenarios

The app runs on a **simulated clock**. Open **Demo controls** at the bottom of any page (under “CampusQueue · Version 1”). From there you can:

- load a scenario (presets below)
- set the day and time
- pause the clock, or run it at ×1 or ×10
- reset to the current scenario
- force the load error (M12)
- force a report failure (M19)
- set the age of any estimate

You can also load a scenario from the URL. Add `&paused=1` to keep the clock still during a test session:

| Preset | URL | What it loads |
|---|---|---|
| T1 Check if a visit fits | `http://localhost:8000/?preset=T1&paused=1` | Tue 1:00 PM, From JMSB floor 0, To CL, no time set. Tap **30 min**, then **Birks**. |
| T2 Find an alternative | `?preset=T2&paused=1` | Tue 12:10 PM, To H, 20 min. Open **Tim Hortons (Hall)**. |
| T3 Check an estimate | `?preset=T3&paused=1` | Tue 12:00 PM, To JMSB, 45 min. Open **Health Services (walk-in)**. |
| Team session script | `?preset=TEAM&paused=1` | Tue 12:50 PM, From JMSB, To CL, no time set. |
| Boundaries | `?preset=B20`, `B19`, `B14`, `BCLOSE`, `ADV`, `ADVOK`, `STALE` | Birks at 20 / 19 / 14 min; Birks at 4:58 PM; advisor on Wednesday; advisor Tue 2:00 PM (60 min); Tim Hortons estimate 75 min old |

Without a preset, the app starts on Tue 1:00 PM with no time set. The From field is remembered from the last visit.

## Tests

```bash
node --test                      # unit tests for src/calc.js (Node 18+)
python3 -m http.server 8000 &    # then, optional browser smoke test:
PLAYWRIGHT_DIR=/path/to/folder/with/node_modules/playwright-core node tests/smoke.mjs
```

The smoke test needs `playwright-core` and Google Chrome. It runs T1–T3 and the acceptance checklist, and checks for console errors and external requests. Results are in `TESTING_READINESS.md`.

## Folder structure

```
index.html            page shell: status bar, main, footer (Version 1 + Demo controls), tab bar, sheet, live region
src/calc.js           the one pure calculation module (verdicts, closed rule, alternatives, validation)
src/main.js           screens S1–S8, routing, sheets, simulated clock, demo controls
styles/main.css       design tokens from the Output C design system
data/                 JSON data copied from CampusQueue_ClaudeCode_Input/02_data
tests/calc.test.js    node --test unit tests (every scenario and boundary case, all invalid inputs)
tests/smoke.mjs       headless-browser smoke test
versions/CampusQueue_v1.zip   frozen copy of the runnable Version 1 site
CampusQueue_ClaudeCode_Input/ the input package used to generate Version 1 (spec, data, prototype, flows)
README.md · SIMULATED.md · TESTING_READINESS.md · CHANGELOG.md
```

After committing Version 1, tag it: `git tag v1.0 && git push origin v1.0`. Do not change Version 1; later fixes go into Version 2.

The earlier React build (commit `3d07668`) was replaced by this version; it stays in the git history.
