# Final verification: Version 4 (final)

**These are the focused checks run after Version 4 was produced. They are separate from the three testing rounds with participants (Round 1 on Version 1, Round 2 on Version 2, Round 3 on Version 3) and do not replace them.**

- Version checked: branch `iteration-4`, tag `v4.0`.
- Date: November 30, 2026. Node 24, Chrome (Playwright, headless), viewport 360 × 640 (320 × 640 for reflow).
- Who ran them: the AI tool (Claude Code), with automated browser scripts reading only what the screen shows. No participants.
- Checks list: findings document, Section 6 (V4-01 to V4-11).
- Every row below was observed in this run. Nothing is marked Pass without being run. Usability or UX improvement from R3-01 and R3-02 is **not** claimed; that needs V4-11.
- Full results: `Phase3_Docs/V4_evidence/Team180_V4_check_results.csv` (141 rows). Script: `Team180_V4_check_script.mjs`.

## Checks V4-01 to V4-11

| ID | Check | Expected result | Actual result | Status | Evidence |
|---|---|---|---|---|---|
| V4-01 | Unit tests, build and lint | All pass; calculation tests unchanged | 37 / 37 tests pass. The 28 Version 3 tests are unchanged (`git diff v3.0 -- tests/estimate.test.ts` only adds lines). `npm run build` built; `npm run lint` reported no problems. | Pass | `npm test`, `npm run build`, `npm run lint` (output below) |
| V4-02 | Scenario A presets (T1, T2, TEAM) and boundary cases | Same totals and verdicts as Version 3 | T1 Birks 15/20 Fits; T2 Tim Hortons 14/25 Uncertain: might fit; T3 Health 53/83 Doesn't fit; TEAM and `?time=12:50&day=2` identical on reload and Refresh; Birks 20/19/14 min → Fits / Uncertain: might fit / Doesn't fit; closing, Wednesday and stale messages unchanged. 15 / 15 rows pass. | Pass | Unit tests T1, T2, T3, Boundaries, R1-04; browser rows P1–P4, P2b, B1–B6, D1–D2 |
| V4-03 | Scenario B (`?preset=ADVOK&paused=1`), From Hall ground floor: advisor | Best 40, worst 50, Fits (60 min) | 40 / 50, Fits (mouse and keyboard) | Pass | Browser rows V4-03, V4-K1; unit test "Extra: advisor" |
| V4-04 | Scenario B, class at 2:20: Tim Hortons and LB Café | Tim Hortons 10 / 21 Uncertain; LB Café 11 / 13 Fits; "Try instead" lists only Fits options | ⊕ Other → Class start time → "2:20" gives "Class at 2:20 PM → 20 min from now". Tim Hortons 10 / 21 "Uncertain: might fit"; LB Café 11 / 13 Fits. Try instead: LB Café (13, Fits), GM Deli (18, Fits); no Uncertain option. Same with the keyboard only. | Pass | Browser rows V4-04a–e, V4-K3; unit test "R3-01: Scenario B, class at 2:20" |
| V4-05 | Scenario B, 60 min: Health Services Uncertain wording (R3-01) | Best 51, worst 81; "Uncertain: might fit"; "Fits only if the wait is 39 min or less"; both outcomes shown | 51 / 81. Banner: "Uncertain: might fit" / "Fits only if the wait is 39 min or less. Expected wait: 30–60 min." / "Short wait (30 min): 51 min total, you make it." / "Long wait (60 min): 81 min total, you are late." Flag icon + word + amber colour kept; each outcome has its own icon. FR also checked. | Pass | Browser rows V4-05a–d, V4-K4, V4-FR1; unit tests R3-01 (X = 39; X is the longest wait that still fits) |
| V4-06 | Worst-case sum line (R3-02) | Explicit sum shown and equal to the worst case for every service | Checked on all 7 SGW services in 3 situations (Scenario B; Scenario A T2; From EV floor 2): the sum, rounded up, equals the "Worst case" row each time, and the highlighted part is the longest wait. Fractional example: "Worst case = 3.5 walk + 17 wait + 4 service + 0 walk to class = 24.5, rounded up to 25 min". | Pass | Browser rows V4-06 (×3), V4-06b, V4-FR2; unit test R3-02 (every service, 5 routes, 2 floors, 4 times) |
| V4-07 | Save at the top of the result page (R3-03) | Visible without scrolling at 360 × 640; in sync with the bottom button; sections expand by keyboard | Top Save at y = 88–132 px of 640, 44 px high. Top Save → both pressed and the visit saved; bottom button → both unpressed. Keyboard: Tab to the top Save, Enter saves, "Visit saved." announced in the polite status region. Each of the 3 sections: closed by default, Enter opens, Space closes. With them closed, the verdict, breakdown, sum, source, age, simulated note and final-decision line are still visible. | Pass | Browser rows V4-07a–f |
| V4-08 | "Saved (N)" shortcut on Home (R3-04) | Visible without scrolling; correct count; opens the list | No saved visits: no shortcut. Two saved: "Saved (2)" in the first screen, 44 px. Mouse: opens the list (2 rows) and shows its heading. Keyboard: Enter opens it and focus moves to "Saved visits (2)". After removing one with ×: "Saved (1)". | Pass | Browser rows V4-08a–e, V4-K3 |
| V4-09 | Time link (R3-05) | `?time=14:00&day=2&paused=1` shows Tuesday 2:00 PM and stays paused | "Demo clock: Tuesday, 2:00 PM" and "Updated 2:00 PM"; the same after 61 s. `?preset=TEAM&paused=1&time=14:00&day=2` → Tuesday 2:00 PM (Version 3 showed 12:50 PM). All 11 presets load their own clock; `?time=12:50&day=2` → Tuesday 12:50 PM; `?time=abc` shows a notice. | Pass | Browser rows V4-09a–e; unit tests R3-05 (4) |
| V4-10 | Error and recovery path | Invalid minutes (0, 300, "abc") show the message next to the field; forced load error shows Retry and recovers | "0" → "Enter at least 1 minute."; "300" → "Enter 240 minutes or less."; "abc" → "Use numbers only, for example 30." Each appears under the field and is linked with `aria-describedby`; focus stays in the field (keyboard). Forced failure (Demo controls) → "Couldn't load new estimates. Showing data from 2:00 PM." with Retry. After turning the failure box off, Retry recovers (mouse and keyboard). See unresolved issue 3. | Pass | Browser rows V4-10a–e |
| V4-11 | Targeted participant retest of Tasks 2 and 4 (R3-01, R3-02) | ≥ 80% Correct with new participants | Not run | Not tested: to be run by the team with new participants | — |

## Other checks run at the same time

| Check | Result | Status | Evidence |
|---|---|---|---|
| All Version 2 and Version 3 browser checks (regression), with the newly collapsed sections opened first | 96 / 96 pass | Pass | CSV rows D1–C1, V1–V22 |
| Scenario A Tasks 1–4 with the keyboard only (Version 2 script) | Pass | Pass | Rows K1–K8 |
| French: no English left on the screens checked, including the new text | Pass | Pass | Rows L1, L2, V4-FR1–3 |
| No sideways scroll at 320 px (Home with the shortcut; result page with all sections open) | Pass | Pass | Rows W1, V4-W1 |
| No console errors during the whole run | 0 errors | Pass | Row C1 |
| Static build served at the root (`npm run preview`) and under `/CampusQueue/` (local server that behaves like GitHub Pages, with `404.html`) | Home, result, reload on a result page and opening `/maps` directly all work in both | Pass | Steps in README, "Deploy"; run on November 30, 2026 |
| Version zips 1–4 install, test, build and start | All four ok | Pass | "Version packages" below |

## Unit test output (`npm test`)

```
✔ R3-05: ?time=14:00&day=2&paused=1 gives Tuesday 2:00 PM, paused
✔ R3-05: an explicit time in the URL wins over a preset clock; the preset fills in the rest
✔ R3-05: every preset still loads its own clock
✔ R3-05: common ways of writing the time and day are read; unreadable ones are flagged
✔ T1: Birks, Tue 1:00 PM, JMSB → CL, 30 min → 15/20 Fits
✔ T2: Tim Hortons, Tue 12:10 PM, → H, 20 min → 14/25 Uncertain
✔ T2: Try instead = LB Café, Fits, 11/13; Loyola Café excluded
✔ R2-01: current Uncertain → only Fits options (T2: Tim Hortons → LB Café, GM Deli; EV Snack Bar left out)
✔ R2-01: current Doesn’t fit → Fits first, then Uncertain (“Might fit”)
✔ R2-01: current Fits → no Try instead
✔ R2-01: nothing better → empty list (UI shows “No other option fits your N min.”)
✔ Extra: advisor, Tue 2:00 PM, H → H, 60 min → 40/50 Fits
✔ T3: Health, Tue 12:00 PM, JMSB → JMSB, 45 min → 53/83 Doesn’t fit, no stale warning
✔ Team script, Tue 12:50 PM from JMSB
✔ Boundaries: Birks at 20 / 19 / 14 min
✔ Boundary: Birks Tue 4:58 PM → closed message
✔ Boundary: advisor Wednesday → closed message
✔ Boundary: estimate 75 min old → M14; 60 → none
✔ Floor penalty: JMSB floor 3 adds 1 min
✔ Other minutes validation (M3–M7)
✔ Next class validation (M8, M9)
✔ Loyola Café from SGW → no verdict (M28)
✔ No time set → estimates but no verdict (M1)
✔ R1-09: advisor gets a verdict with To = CL (EV ↔ CL = 4 min)
✔ A missing walking time → no verdict, no guess
✔ Drift stays inside the original range
✔ formatTime
✔ R1-04: loading the test preset twice gives identical values (and refreshes do not change them)
✔ R1-04: drift only with the live clock, and it stays inside the sample range
✔ R1-03: a typed 1:15 at 12:50 PM means 1:15 PM (25 min); 13:15 and future AM times unchanged
✔ R1-08: calculated messages in French
✔ R2-02: every service has recent sample reports, newest first, inside its sample wait range
✔ R3-01: Health Services from the Hall Building ground floor, 60 min → 51/81 Uncertain, threshold X = 39
✔ R3-01: Scenario B, class at 2:20 (20 min): Tim Hortons 10/21 Uncertain, threshold 16 (same building: 20 − 4 service); LB Café 11/13 Fits
✔ R3-01: the threshold is the longest wait that still fits (derived from the same numbers as the verdict)
✔ R3-02: the worst-case sum equals the worst case for every service, route, floor and time
✔ R3-02: Health from the Hall Building, 60 min: 3 walk + 60 wait + 15 service + 3 walk to class = 81
ℹ tests 37
ℹ pass 37
ℹ fail 0
```

## Version packages

Each zip in `versions/` was unzipped into an empty folder, then `npm ci`, `npm test`, `npm run build` and `npm run dev` were run, and the page and the app script were fetched (HTTP 200). None of them contains `node_modules` or `.git`. The zips are the team's local copies and are not in git (`versions/` is ignored).

| Package | Install | Unit tests | Build | Starts (dev server) |
|---|---|---|---|---|
| `CampusQueue_v1.zip` (tag `v1.0`) | ok | 18 / 18 | ok | ok (200) |
| `CampusQueue_v2.zip` (tag `v2.0`) | ok | 23 / 23 | ok | ok (200) |
| `CampusQueue_v3.zip` (tag `v3.0`) | ok | 28 / 28 | ok | ok (200; the first attempt timed out after 4 s on a busy machine, then passed with a 12 s wait) |
| `CampusQueue_v4.zip` (tag `v4.0`) | ok | 37 / 37 | ok | ok (200) |

## Unresolved issues

1. **V4-11 not tested.** Whether R3-01 and R3-02 fix the Task 4 and Task 2 interpretation problems is unknown until the team retests with new participants. Round 3 had 3 participants and a new scenario, so its percentages are not directly comparable with Rounds 1–2.
2. **The time dialog does not keep keyboard focus inside it** (found during these checks; also in Versions 2 and 3, and not part of R3-01 to R3-05). From the OK button, Tab moves to the page behind the dialog. Escape, Cancel and OK work, and focus returns to the opener. Not fixed, because Version 4 changes only what the findings require.
3. **Demo controls: "Make the next Refresh fail (M12)" stays on until it is unchecked.** Despite the label, every Refresh and Retry fails while the box is ticked. Recovery works once the tester unticks it (V4-10). Unchanged since Version 1; it only affects testers.
4. **R3-05: the team's exact failure could not be reproduced.** On a fresh load, Version 3 already read `?time=14:00&day=2&paused=1` correctly. It showed 12:50 PM only when the link also had `preset=TEAM`. Version 4 fixes that case and accepts more time spellings, so the most likely causes are covered. Reloading on a result page reached by an in-app link still drops the link's parameters (the address no longer has them), as in every version: open the test link again.
5. **R3-01 wording edge case.** For 144 of 4,824 Uncertain combinations checked (all services, buildings, floors and 1–120 min), X is below the shortest wait, because the best case fits only when the service is also at its shortest. The threshold sentence is then replaced by "Fits only if both the wait and the service are as short as possible." None of the test scenarios hit this case.
6. **Top Save button name.** Its accessible name is always "Save this visit", with `aria-pressed` for the state, while the visible word changes from "Save" to "Saved". Screen readers announce "Save this visit, toggle button, pressed".
7. **Some older controls are 36 px high, under the 44 px target** (also in Versions 2 and 3, not changed): the custom-time chip (e.g. "60 min") and its × on Home.
8. **Simulated data (unchanged, documented in SIMULATED.md).** All waits, reports and estimates are sample data. The "Report the actual wait" sheet says it is stored in this browser, but nothing is stored. Loyola walking times are estimated from map distance, and landmark positions are approximate.
9. **Trust limitations** (Section 4 of the findings): the real wait remains hard to predict, and the stale-estimate threshold stays at 60 minutes. No change was made.
10. **No public link was created.** The build was checked locally only; deploying (Vercel, Netlify or GitHub Pages) is a team step (README, "Deploy").
