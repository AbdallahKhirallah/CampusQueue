# Testing readiness: Version 3 (Round 3)

Checked on November 29, 2026 on branch `iteration-3` (tag `v3.0`), Node 24, Chrome, 360 × 640 viewport (320 px for reflow).
Ready for Round 3: **yes**, with the open points listed at the end. The Version 2 readiness record is kept in git history (tag `v2.0`).

## Findings document, Section 6: checks

| Check | Expected result | Result | Evidence |
|---|---|---|---|
| All unit tests, build and lint | Pass (alternatives tests updated for R2-01) | **Pass**: 28/28 tests; `npm run build` and `npm run lint` with no errors. The 23 earlier tests are unchanged; 4 alternatives tests and 1 sample-report test were added. | Test output below |
| T1 / T2 / T3 presets and boundary cases | Same totals and verdicts as Version 2 | **Pass**: T1 Birks 15/20 Fits; T2 Tim Hortons 14/25 Uncertain; T3 Health 53/83 Doesn't fit; advisor 40/50 and 42/52 Fits; boundaries 20/19/14 min; closing, Wednesday and stale messages unchanged | Unit tests; browser checks P1–P4, B1–B6, A2 |
| Tim Hortons Uncertain (Task 3 situation) | "Try instead" lists only Fits options (R2-01) | **Pass**: T2 preset: LB Café (worst 13) and GM Deli (worst 19), both Fits. EV Snack Bar (Uncertain) is no longer listed. No "Might fit". | Unit test; browser check V1 |
| Health Services Doesn't fit | Fits options first, then "Might fit" options, clearly separated (R2-01) | **Pass, with a note**: Health Services is the only health service in the data, so no option is better and the screen shows "No other option fits your 45 min." (V3). The Doesn't fit layout was checked with Tim Hortons at 13 min, To = H: LB Café (Fits), then a separate "Might fit" heading with GM Deli (Uncertain) (V2). | Unit tests; browser checks V2, V3 |
| A service that Fits | No "Try instead" section (R2-01) | **Pass**: Birks, T1, 30 min | Unit test; browser check V4 |
| Any result screen | Day-to-day variation note visible; recent reports shown and labelled as sample (R2-02) | **Pass** on Birks, Tim Hortons, Health Services, Academic advisor and LB Café: note shown, "Recent student reports (sample data)" with 3 reports and their times | Unit test; browser checks V5, V6 |
| Saved visits list | Remove from the list in one step, Undo works, keyboard accessible (R2-03) | **Pass**: one press removes the visit; "Tim Hortons (Hall) removed." + Undo in its place, focused; Undo (Enter) restores it in the same place; Tab + Enter on "Remove LB Café from saved visits" works | Browser checks V7–V10 |
| Maps tab, SGW and Loyola | Main buildings shown as labelled landmarks, distinct from service pins (R2-04) | **Pass**: SGW 9 landmarks, Loyola 6 (AD, CC, SC, SP, VL, CJ); grey squares with code + name, named for screen readers; SGW still has 7 service pins (round, coloured by verdict) | Browser checks V11–V14; screenshots |
| Loyola buildings restored | All six Loyola buildings in From/To and on the map; SGW unchanged | **Pass**: From picker lists AD, CC, SC, SP, VL, CJ with floors; Loyola Café from Vanier Library, 30 min: worst case 11 min, Fits; all SGW checks unchanged | Browser checks V18, V19; screenshots |
| Buildings as Maps destination | Every building of the campus can be chosen as destination, with directions | **Pass**: SGW list has 7 services + 9 buildings; Hall Building shows 4 min walk and Tim Hortons inside; Vanier Library from AD shows 3 min | Browser checks V20–V22 |
| French | New text also translated | **Pass**: note, reports, "Pourrait convenir", remove/undo, landmark names; automated scan found no English | Browser checks V15–V17, L1 |
| Round 3 with participants | Same four tasks and four UX questions; compare against Versions 1 and 2 | **Not done yet**: this is the team's Round 3 | — |

## Version 2 improvements kept (regression)

All Version 2 browser checks were rerun on Version 3 and pass: deterministic test sessions (D1, D2), worst-case explanation (R1–R7), minutes-or-time entry (N1–N5), complete floor list (F1–F3), four food options (M1), advisor with To = CL (A1–A3), French (L1, L2). Also Tasks 1–4 with the mouse (T1m–T4m2) and with the keyboard only (K1–K8), no sideways scroll at 320 px (W1), and no console errors (C1).

Browser checks: **96 / 96 pass**. Script and results: `Phase3_Docs/V3_evidence/` (`Team180_V3_check_script.mjs`, `Team180_V3_check_results.csv`).

## Unit test output (`npm test`)

```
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
ℹ tests 28
ℹ pass 28
ℹ fail 0
```

## Not done, partly done, or different from the findings document

1. **Health Services and "Might fit":** see the table above. No health service was added, because the findings allow data changes only where a finding asks for them.
2. **Landmark and Loyola building positions** are approximate. They were checked against the OpenStreetMap labels on screen; ER, FB, GN, CC, SC, SP and CJ are estimates. The team should look at both maps and report any building in the wrong place. The SGW extras cannot be chosen as From/To, because they have no walking times. Loyola walking times are sample values from map distance, not from the input package.
3. **Sample reports** are fixed values for each service, inside its sample range. Their times count from the app clock at load, so in a paused test session they always read the same. A report sent with "Report the actual wait" still does not appear in the list. Unchanged since Version 1, and noted in SIMULATED.md.
4. **Undo row:** it stays until another visit is removed or the user leaves Home; there is no timeout, so keyboard and screen-reader users have time to reach it. Focus moves to Undo after a removal, because the pressed button no longer exists.
5. **Team documents for Round 3:** the task wording, test link and success criteria are unchanged. At Task 3 with To = H (25 min), Tim Hortons fits, so there is no "Try instead" section. With To = CL, Tim Hortons is Uncertain (17/28) and "Try instead" lists LB Café (14), GM Deli (21) and EV Snack Bar (23), all Fits.
6. **Known issue, not in any finding (unchanged):** the Report sheet says "Stored only in this browser (simulated)", but nothing is stored.
7. **Round 3 participant testing:** not done (team activity).
