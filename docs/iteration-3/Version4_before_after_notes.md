# Version 3 → Version 4: before/after notes for the report

"Before" = Version 3 (tag `v3.0`), "After" = Version 4, the final website (tag `v4.0`). These notes describe the design change only. Whether Tasks 2 and 4 improved is decided by the targeted retest with new participants (V4-11), which has not been run yet.

| Finding | Screen affected | Before (Version 3) | After (Version 4) | How it is checked |
|---|---|---|---|---|
| R3-01 | Result screen, verdict banner; verdict badges everywhere | "Uncertain" with "You arrive at your next class in Hall Building on time only if the wait is short. In the worst case you would be late." No number said how short. | "Uncertain: might fit". "Fits only if the wait is 39 min or less. Expected wait: 30–60 min." Then two outcomes with icons: "Short wait (30 min): 51 min total, you make it." and "Long wait (60 min): 81 min total, you are late." | Unit tests (X = 39); V4-05 passed; V4-11 retest of Task 4 (≥ 80% Correct) not run |
| R3-02 | Result screen, time breakdown | Separate rows for walk, wait, service, walk to class, best and worst case. The sum was only shown in "How this is calculated". | Under the rows: "Worst case = 3 walk + **60 wait** + 15 service + 3 walk to class = 81 min", with the longest wait highlighted and "The longest wait (highlighted) is only one part of the worst case." | Unit tests (sum = worst case); V4-06 passed; V4-11 retest of Task 2 not run |
| R3-03 | Result screen, top and lower part | Save only at the very end of a long page. "How this is calculated", the day-to-day note and the student reports were always open. | A Save (bookmark) button next to the service name, in sync with the bottom button. The source, age and simulated note stay visible in "About this estimate". The three detail sections are closed by default and open with a tap or the keyboard. | V4-07 passed |
| R3-04 | Home, top | Saved visits only at the bottom of Home. | A "Saved (N)" button under the header opens the list, scrolls to it and moves focus to its heading. | V4-08 passed |
| R3-05 | Test link (all screens) | A link with both a preset and `time=` used the preset's clock (12:50 PM). Unusual time spellings were ignored without notice. | An explicit time and day in the URL always win. More spellings are read, an unreadable one shows a notice, and Demo controls show the demo clock. | Unit tests; V4-09 passed |

## Screenshots to take for the report (same link and steps on `v3.0` and `v4.0`)

Version 4 screenshots taken during the final verification are in `Phase3_Docs/V4_evidence/screenshots/`. Version 3 ones are in `V3_evidence/screenshots/`. Still to take for exact pairs on `v3.0`:

1. R3-01: `?preset=ADVOK&paused=1`, open Health Services. Verdict banner (V3: "Uncertain"; V4: threshold and outcomes).
2. R3-02: same page, the Time breakdown card.
3. R3-03: same page, the first screen at 360 × 640 (V4: Save next to the name), then the full page (V4: sections closed).
4. R3-04: Home with two saved visits, first screen (V4: "Saved (2)").
5. R3-05: `?preset=TEAM&paused=1&time=14:00&day=2`, Demo controls open (V3: clock at 12:50 PM; V4: "Demo clock: Tuesday, 2:00 PM").

Do not add results to these notes until the retest (V4-11) has been run.
