# Testing readiness: Version 2 (Round 2)

Checked on November 28, 2026 on branch `iteration-2` (tag `v2.0`), Node 24, Chrome, 360 × 640 viewport (320 px for reflow).
Ready for Round 2: **yes**, with the open points listed at the end.

## Findings document, Section 6: checks

| Check | Expected result | Result | Evidence |
|---|---|---|---|
| All unit tests, build and lint | Pass (existing + new tests for R1-04 and R1-09) | **Pass**: 23/23 tests; `npm run build` and `npm run lint` with no errors | Test output below |
| Test link loaded twice | Identical numbers (R1-04) | **Pass**: `?preset=TEAM&paused=1` and `?time=12:50&day=2`, each loaded twice and refreshed once: rows identical | Browser checks D1, D2 |
| T1 / T2 / T3 presets | Same verdicts and totals as Version 1 | **Pass**: T1 Birks 15/20 Fits; T2 Tim Hortons 14/25 Uncertain, Try instead LB Café 13 Fits; T3 Health 53/83 Doesn't fit; advisor 40/50 Fits; boundaries 20/19/14 min; closing, Wednesday advisor and stale messages unchanged | Unit tests; browser checks P1–P4, P2b, B1–B6 |
| Result screen | Plain-words worst-case definition with the trip end point; verdict meaning in words; "How this is calculated" with this trip's numbers (R1-01, R1-02) | **Pass** | Browser checks R1–R7 |
| Next-class sheet | Shows the converted minutes; accepts a time or minutes; no sudden jump; announcement (R1-03) | **Pass**: "Class at 1:15 PM → 25 min from now"; minutes tab "25 min → until about 1:15 PM"; stays on Home; "Time set: 25 min. Verdicts updated." "No sudden jump" is a judgement call: badges fade and focus returns to the opener. Round 2 comments will show whether it works for participants. | Browser checks N1–N5, K4, K5 |
| From/To selector | All floors available, including Hall 8th; restyled (R1-05, R1-06) | **Pass**: Hall Building offers ground + 1–12; floor 8 selected; "Your route" card | Browser checks F1–F3 |
| Food list | At least four SGW food options (R1-07) | **Pass**: Tim Hortons, LB Café, EV Snack Bar, GM Deli | Browser check M1 |
| French | No English text left (R1-08) | **Pass**: automated scan of Home, six result screens, all minutes errors, next-class errors, Shuttle and Maps found no English words. Screens were also viewed in screenshots. Not reviewed by a native French speaker. | Browser checks L1, L2 |
| Advisor with To = CL | Verdict shown (R1-09) | **Pass**: team session Doesn't fit (arrives before 2:00 PM opening); Tue 2:00 PM, 60 min → 42/52 Fits | Unit test; browser checks A1–A3 |
| Round 2 with participants | Same four tasks and four UX questions; compare against Version 1 results | **Not done yet**: this is the team's Round 2 | — |

## Other checks from the Version 2 prompt

| Check | Result |
|---|---|
| Tasks 1–4 with the mouse (team session) | **Pass** (T1m–T4m2) |
| Tasks 1–4 with the keyboard only | **Pass** (K1–K8): chips, route card, building list, links and the time dialog reachable with Tab and Enter; focus returns to the opener |
| No sideways scroll at 320 px (Home, Tim Hortons, Health) | **Pass** (W1). One overflow found and fixed during this check (long source label). |
| No console errors | **Pass** (C1) |

Browser checks: 67 / 67 pass. Script and full results: `Phase3_Docs/V2_evidence/` (`Team180_V2_check_script.mjs`, `Team180_V2_check_results.csv`).

## Unit test output (`npm test`)

```
✔ T1: Birks, Tue 1:00 PM, JMSB → CL, 30 min → 15/20 Fits
✔ T2: Tim Hortons, Tue 12:10 PM, → H, 20 min → 14/25 Uncertain
✔ T2: Try instead = LB Café, Fits, 11/13; Loyola Café excluded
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
ℹ tests 23
ℹ pass 23
ℹ fail 0
```

## Not done, partly done, or different from the findings document

1. **R1-05, To floor:** every floor is offered for **From**, which the calculation uses. The To field still picks a building only, because the next-class floor is not part of the calculation. Adding it would change nothing on screen except the label.
2. **R1-05, floor counts** (JMSB 15, Hall 12, LB 9, EV 17, GM 9, CL 6, AD 3) are sample values chosen for this prototype. The team should confirm or correct them.
3. **R1-03, extra:** a typed 1:15 is read as 1:15 PM when 1:15 AM has already passed. The findings document does not ask for this. It was added because the Task 3 wording says "1:15" and the field is 24-hour. The conversion line shows the reading before saving.
4. **R1-02, wording:** the wait source says "based on past weeks and on wait times reported by students", as the findings document asks. The same card says all values are simulated sample data. In this prototype, "Report the actual wait" does not change any estimate.
5. **Known issue, not in any finding (unchanged):** the Report sheet says "Stored only in this browser (simulated)", but the report is not stored. To fix in a later version if the team agrees.
6. **Team documents to update for Round 2:** the Task 3 expected outcome now includes EV Snack Bar and GM Deli. At 25 min from JMSB: with To = H, all four food places fit. With To = CL, Tim Hortons is Uncertain (17/28), and LB Café (12/14), GM Deli (15/21) and EV Snack Bar (15/23) fit. The task wording, test link and success criteria are unchanged.
7. **Round 2 participant testing:** not done (team activity).
