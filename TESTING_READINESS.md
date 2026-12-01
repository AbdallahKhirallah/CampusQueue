# Testing readiness: Version 4 (final)

Version 4 is the final website. It has no further testing round in the course plan. Its focused checks, including the findings document's Section 6 (V4-01 to V4-11), are in **[FINAL_VERIFICATION.md](FINAL_VERIFICATION.md)**, kept separate from the three participant rounds. The readiness records for Versions 2 and 3 are in git history (tags `v2.0`, `v3.0`).

## Ready for the targeted retest (V4-11)?

**Yes**, for Tasks 2 and 4 with new participants, using the same tasks, success criteria and UX questions as Round 3:

| Item | Value |
|---|---|
| Test link (Scenario B) | `http://localhost:5173/?preset=ADVOK&paused=1`: Tuesday 2:00 PM, From Hall Building ground floor, To Hall Building, 60 min, clock paused |
| Same clock as a time link | `http://localhost:5173/?time=14:00&day=2&paused=1` (route from the last session, so set From/To first or use the preset) |
| Round 3 start (EV Building, 2nd floor) | Open the preset, then From → EV Building → floor 2. Health Services then shows 52 / 82, Uncertain: might fit, "Fits only if the wait is 38 min or less". |
| Task 2 correct answer | The worst case is the whole trip with the longest wait (walk there + longest wait + service + walk to class), not the wait alone. The label shows the verdict. |
| Task 4 correct answer | Health Services might fit only if the wait is short (39 min or less from the Hall Building; 38 from EV floor 2); with a long wait you are late. |
| What to watch | Whether participants read "Uncertain: might fit", the threshold line and the two outcomes (R3-01), and the sum line (R3-02) |

Open the link in a new private window for each participant, so no saved route, language or saved visits carry over. Do not reload a result page during a session; open the test link again instead (FINAL_VERIFICATION.md, unresolved issue 4).

## Summary of the final checks

- Unit tests: 37 / 37 (the 28 Version 3 tests are unchanged). Build and lint pass.
- Browser checks: 140 pass and 1 observation, out of 141 rows. This includes all Version 2 and 3 checks as regression, V4-02 to V4-10 with mouse and keyboard, French, 320 px and console errors.
- V4-11 (participant retest): not tested.
- Unresolved issues: listed at the end of FINAL_VERIFICATION.md.
