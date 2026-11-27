# Prompt to paste into Claude Code

> Put this whole folder (`CampusQueue_ClaudeCode_Input/`) inside an empty project folder, open Claude Code in that project folder, and paste everything below the line.

---

You are building **CampusQueue Version 1**, a runnable website that implements the final high-fidelity prototype (Output C) of our SOEN 357 project. Everything you need is in `CampusQueue_ClaudeCode_Input/`:

- `01_SPEC.md`: **the source of truth** for screens, interactions, calculation rules, exact messages, accessibility targets and simulated features.
- `02_data/`: representative data (services, walking times, buildings, simulated shuttle) and the **expected results** for every task scenario and boundary case.
- `03_prototype/`: the Figma Output C frames (`figma_hifi_C/`), screen exports (`screens/`), the design system and the prototype PDF. Use these for layout and look. Live Figma link is in the spec.
- `04_flows/`: conceptual model, information architecture, task flows T1–T3, storyboards.
- `05_ACCEPTANCE_CHECKLIST.md`: what "ready for testing" means.

Read all of the spec and look at every image in `03_prototype/` and `04_flows/` before writing code. When the Figma frames and the spec disagree, **follow the spec** (the Figma prototype had inconsistent numbers, findings F1–F7 in spec §10).

## What to build
1. A static, no-backend website in plain **HTML, CSS and vanilla JavaScript (ES modules)**. No build step, no frameworks, no external CDNs, no third-party map tiles. It must run offline with `python3 -m http.server 8000` (or `npx serve`).
2. Implement the essential tasks **T1, T2, T3** end to end, plus all screens S1–S8, interactions (§4), calculation rules (§5) and exact messages (§6).
3. Put the calculation in **one pure module** (`src/calc.js`) used by every screen, so Home and Result can never disagree.
4. Load data from JSON files copied into `data/`.
5. Add a **simulated clock** and a hidden **Demo controls** panel with presets for T1, T2, T3 and every boundary case, plus "force load error" and "set estimate age".
6. Meet the accessibility targets A1–A13 (semantic HTML, real buttons and links with names, focus ring, live regions, 44 px targets, reflow at 320 px).
7. Label all simulated features in the UI, as listed in §9.

## Tests and checks (do these yourself before you finish)
- Write unit tests for `calc.js` with Node's built-in test runner (`node --test`). Cover every row of `scenarios_expected_results.json` and `boundary_cases.json`, plus all invalid inputs in §6 (empty, 0, −5, 300, 240, "abc", past class time).
- Start the server and run through T1, T2 and T3 yourself, with mouse and keyboard only. Then go through `05_ACCEPTANCE_CHECKLIST.md` and fix anything that fails.
- If a headless browser is available (e.g. Playwright), add a small smoke test that loads the page, runs T1–T3 and checks for console errors. Otherwise, document the manual check.

## Deliverables in the project root
- `index.html`, `src/`, `styles/`, `data/`, `tests/`
- `README.md`: what it is, **how to run it** (exact commands for macOS/Windows/Linux, the URL to open, how to open Demo controls, how to load each task scenario), how to run the tests, the folder structure.
- `SIMULATED.md`: every simulated or fake behaviour, how it is simulated, and what a real version would need.
- `TESTING_READINESS.md`: the acceptance checklist with Pass/Fail for each item, the test output, the browsers you checked, and known limitations.
- `CHANGELOG.md` with a **Version 1** entry.

## Preserve as Version 1
When everything passes:
1. `git init` (if needed), commit everything with the message "CampusQueue Version 1: implements Output C essential tasks T1–T3".
2. Create the tag **`v1.0`**.
3. Also create `versions/CampusQueue_v1.zip` containing the runnable site (not `.git`, not `CampusQueue_ClaudeCode_Input/`), so Version 1 is kept even after later changes.
4. Show the version number "Version 1" in the app footer and in `README.md`.

Do not change Version 1 after tagging. Later fixes go into Version 2.

Finally, give me a short summary: how to run it, test results, what is simulated, and anything you could not finish.
