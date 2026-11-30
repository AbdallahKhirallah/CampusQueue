# Changelog

## Version 3 (tag `v3.0`), Iteration 2 revisions

Input: `docs/iteration-2/CampusQueue_Version3_Input_Round2_Findings.docx` (Round 2 testing of Version 2, participants P6–P9).
The time calculation, essential tasks, test links (`?time=12:50&day=2`, `?preset=TEAM&paused=1`), demo presets and every Version 2 improvement are unchanged. The only rule that changed is the "Try instead" rule (R2-01).

| Finding | Priority | Change | Files changed |
|---|---|---|---|
| R2-01 | High | "Try instead" lists only options with a better verdict than the current one. Uncertain → Fits options only. Doesn't fit → Fits options, then Uncertain ones under a separate **Might fit** heading ("Only if the wait is short. Still better than this option."). Fits → no "Try instead" section. When nothing is better, the existing "No other option fits your N min." is shown. Within a verdict, options are sorted by worst case, as before. | `src/lib/estimate.ts` (`alternatives`), `src/pages/ServiceDetailPage.tsx`, `src/lib/i18n.ts`, `tests/estimate.test.ts` |
| R2-02 | Medium | In "How this is calculated", next to the estimate, a plain-words note on every result: "Wait times can vary from day to day. The range (6–17 min) shows the usual spread, and the verdict uses the longest wait, so you stay on the safe side. You make the final decision." Below it, the three most recent student reports for the service with their time and age, under "Recent student reports (sample data)". The reports are fixed sample values inside each service's wait range. No accuracy figures. | `src/data/types.ts`, `src/data/services.ts` (`sampleReports`), `src/lib/time.ts` (`CLOCK_START`), `src/pages/ServiceDetailPage.tsx`, `src/lib/i18n.ts`, `tests/estimate.test.ts` |
| R2-03 | Low | Each row of Saved visits on Home has a remove button named "Remove <service> from saved visits" (44 px). One press removes the visit. The row is replaced by "<service> removed." and an **Undo** button, named "Undo: put <service> back in saved visits". Focus moves to Undo, because the pressed button is gone. Undo puts the visit back in the same place. The button on the visit page is unchanged. | `src/pages/HomePage.tsx`, `src/lib/i18n.ts` |
| R2-04 | Low | The Maps tab shows the main campus buildings as labelled landmarks: a grey square with the code, plus the name, lifted above the point so service pins stay visible. They have no verdict and are not controls (`role="img"` with the name "CL Building (CL), campus building"). Shown: the buildings already in the data (MB, H, LB, EV, GM, CL; AD), plus ER, Faubourg (FB) and Grey Nuns (GN) on SGW. The SGW extras are landmarks only: they are not in From/To and have no walking times. On Loyola, the buildings of the first version of the website are restored as real buildings (see below), so all six appear. The map note explains the grey squares. | `src/data/buildings.ts` (`EXTRA_LANDMARKS`, `landmarksFor`), `src/pages/MapsPage.tsx`, `src/lib/i18n.ts` |

Not implemented, by design (findings document, Section 4): integration with the Concordia app, cross-campus destinations (shuttle trips), and any change beyond R2-02 for "following the recommendation".

Loyola buildings restored (team request, November 30, 2026): Version 1 and 2 had only the Administration Building (AD) on Loyola. Central Building (CC), Student Centre (SC), Science Pavilion (SP), Vanier Library (VL) and Communication & Journalism (CJ), which were in the first version of the website, are back. They can be chosen in From/To (with their floors) and appear on the Loyola map. Their walking times are sample values from map distance (about 70 m/min + 1 min), marked in `src/data/walking.ts`. SGW buildings, SGW walking times, the test links and every SGW result are unchanged. The Loyola default route stays AD → AD. Files: `src/data/buildings.ts`, `src/data/walking.ts`.

Other changes: the footer and README say "Version 3". Tests: 4 new alternatives tests (R2-01) and 1 sample-report test (R2-02); all 23 earlier tests are unchanged and pass. Total 28.

## Version 2 (tag `v2.0`), Iteration 1 revisions

Input: `docs/iteration-1/CampusQueue_Version2_Input_Round1_Findings.docx` (Round 1 testing of Version 1, participants P1–P5).
The calculation rules, essential tasks, test links (`?time=12:50&day=2`, `?preset=TEAM&paused=1`) and demo presets are unchanged.

| Finding | Priority | Change | Files changed |
|---|---|---|---|
| R1-01 | High | The result banner says what the verdict means against the user's time, in words, e.g. "Even in the worst case you arrive at your next class in CL Building on time." It also defines the case in plain words with the trip's end point: "Worst case 20 min: the longest the whole trip could take: walk there, the longest wait, service, and the walk to your next class in CL Building. You have 30 min." For Doesn't fit, the best case is defined instead. In the breakdown, Best and Worst case say "with the shortest wait" and "with the longest wait (used for the verdict)". The verdict stays icon + word + colour. | `src/pages/ServiceDetailPage.tsx`, `src/lib/i18n.ts` |
| R1-02 | High | The "About this estimate" card becomes **How this is calculated**. It shows the formula with this trip's numbers (e.g. "Worst case: 3 + 10 + 3 + 4 = 20 min", with the stairs minute and rounding explained when they apply). It also covers where the wait range comes from (AI prediction from past weeks plus student reports, or posted by staff), what "Updated X min ago" means, and that "all times and estimates are simulated sample data. Nothing is live or real." "Times are estimates. You make the final decision." is kept. The source label now says "(simulated)". | `src/pages/ServiceDetailPage.tsx`, `src/lib/serviceText.ts`, `src/lib/i18n.ts` |
| R1-03 | Medium | One time dialog with a **Class start time / Minutes** switch, so a duration can be typed in the same place. A live conversion line is announced politely ("Class at 1:15 PM → 25 min from now" / "25 min → until about 1:15 PM"). A typed 1:15 is read as 1:15 PM when 1:15 AM has already passed, and the line shows this before saving. After OK the user stays on the same view, the existing announcement says "Time set: 25 min. Verdicts updated.", verdict badges fade to their new value (no animation with reduced motion), and focus returns to the control that opened the dialog. | `src/components/TimePickerDialog.tsx`, `src/components/FitBadge.tsx`, `src/components/Overlay.tsx`, `src/index.css`, `src/lib/estimate.ts` (`resolveClassStart`), `src/lib/i18n.ts` |
| R1-04 | Medium | Test sessions (a preset, the `?time=` test link, or a paused clock) show the same values on every load. Refresh and the 3-minute auto-update no longer change the waits there; simulated drift happens only with the live clock. | `src/lib/estimate.ts` (`refreshedWait`), `src/lib/time.ts` (`TEST_SESSION`), `src/state/AppProvider.tsx`, `tests/estimate.test.ts` |
| R1-05 | Medium | Each building has its own floor count (sample values, e.g. Hall Building ground to 12). In the From picker, choosing a building shows a grid of all its floors (44 px targets). The floor rule (+1 min when not on the ground floor) is unchanged. | `src/data/types.ts`, `src/data/buildings.ts`, `src/components/RouteInputs.tsx` |
| R1-06 | Low | From/To is now a "Your route" card with the same border, spacing and type as the time card, with labelled rows instead of the pill drop-down. Saved visits on Home are collapsed behind a "Saved visits (n)" heading. | `src/components/RouteInputs.tsx`, `src/pages/HomePage.tsx`, `src/components/Collapsible.tsx` |
| R1-07 | Low | Two fictional SGW food services added (sample data): **EV Snack Bar** (EV, wait 5–12, service 3–4) and **GM Deli** (GM, wait 4–9, service 2–3). SGW now has four food options. T2 "Try instead" still lists LB Café first. | `src/data/services.ts` |
| R1-08 | Low | Every message is available in French, including the calculated ones (verdict reasons, closed messages, validation errors M3–M9, stale warning M14), service and building names, directions, times (13 h 15), shuttle notes and demo controls. The calculation module reads its wording from the central messages file. | `src/lib/i18n.ts`, `src/lib/estimate.ts`, `src/lib/directions.ts`, `src/state/context.ts`, `src/state/AppProvider.tsx`, `src/data/*.ts`, all screens in `src/pages/` and the components that show names |
| R1-09 | Low | EV ↔ CL = 4 min added to the sample walking times (known issue I1-01). The Academic advisor now shows a verdict with To = CL. | `src/data/walking.ts`, `tests/estimate.test.ts` |

Not implemented, by design (findings document, Section 4): cross-campus destinations with shuttle trips, and integration with the Concordia app.

Other changes:
- The footer and README say "Version 2".
- New tests: R1-03, R1-04 (×2), R1-08, R1-09. The Version 1 test "missing EV–CL walk" now uses an empty walking table, so the no-route rule is still tested. Total 23 tests.
- New documents: `CHANGELOG.md`, `SIMULATED.md`, `TESTING_READINESS.md`, `docs/iteration-1/Version2_before_after_notes.md`.

## Version 1 (tag `v1.0`, commit `96f14b2`)

React app generated from Output C (Phase 2) and updated from the team's input package on November 27, 2026.
