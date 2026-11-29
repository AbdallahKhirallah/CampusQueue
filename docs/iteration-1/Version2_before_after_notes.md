# Version 1 → Version 2: before/after notes for the report

One row per finding. "Before" describes Version 1 (tag `v1.0`), "After" describes Version 2 (tag `v2.0`).
These notes describe the design change only. Whether a change improved usability or UX is decided by the Round 2 results, not by these notes.

| Finding | Screen affected | Before (Version 1) | After (Version 2) | How the team checks it in Round 2 |
|---|---|---|---|---|
| R1-01 | Result screen, verdict banner and time breakdown | The banner showed the verdict word and one sentence with numbers ("Even in the worst case this takes 20 min. You have 30."). Nothing said what the worst case includes or where the trip ends. | The banner says what the verdict means in words ("Even in the worst case you arrive at your next class in CL Building on time.") and defines the worst case with its end point and the time available. Best and Worst case rows say "with the shortest / longest wait". | Task 2: ≥ 80% Correct (V1: 2/5) |
| R1-02 | Result screen, estimate card | "About this estimate": wait range, source "AI prediction from past weeks", "Last updated X min ago", "Fictional sample data", and a link to a separate sheet. | "How this is calculated": the formula with this trip's numbers, where the wait comes from, what "updated X min ago" means, and "all times and estimates are simulated sample data. Nothing is live or real." | Trust average ≥ 4 (V1: 3.5); reasons no longer ask where data comes from |
| R1-03 | Home, time dialog | Two separate dialogs: next class (start time, 24 h) and Other (minutes). Typing 1:15 meant 1:15 AM, which gave "That time has already passed". | One dialog with a Class start time / Minutes switch and a live conversion line. 1:15 is read as 1:15 PM when 1:15 AM has passed. Badges fade instead of jumping, and focus returns to the opener. | Task 3: 0 duration-entry errors; ≥ 80% independent < 2 min; frustration ≤ 2 |
| R1-04 | All screens (values) | Refresh and the 3-minute auto-update shifted the wait ranges even in test sessions. | In test sessions the values never change. | Load the test link twice: identical numbers |
| R1-05 | Home, From picker | Floors 0–9 for every building, chosen from a native drop-down before choosing the building. | Choose the building, then any of its floors from a grid (Hall Building: ground to 12). | Hall Building floor 8 can be selected |
| R1-06 | Home | From/To shown as two rounded pills joined by dots; saved visits always expanded. | "Your route" card styled like the time card, with labelled rows; saved visits collapsed behind a heading. | No participant mentions clutter or the drop-down |
| R1-07 | Home, Food category; Try instead | Two SGW food options (Tim Hortons, LB Café). | Four: plus EV Snack Bar and GM Deli (fictional, labelled "sample name"). | Task 3 shows ≥ 4 food options |
| R1-08 | All screens in FR | Reasons, closed messages, validation errors, many labels and the service names stayed in English. | Everything in French, including calculated messages, names and times (13 h 15). | Switch to FR: no English on Home, result or errors |
| R1-09 | Home and Result, Academic advisor | No verdict with To = CL ("no walking time in the sample data"). | Verdict shown (EV ↔ CL = 4 min). | Advisor shows a verdict with To = CL |

## Screenshots to take for the report (before = `v1.0`, after = `v2.0`, same link and steps)

Screenshots of Version 2 taken on November 28, 2026 are in `Phase3_Docs/V2_evidence/screenshots/`. Version 1 screenshots are in `V1_evidence/screenshots/`. Still to take for exact before/after pairs:

1. R1-01 / R1-02: `?preset=T1&paused=1`, 30 min, open Birks. Full result screen, V1 and V2.
2. R1-03: `?preset=TEAM&paused=1`, "Use my next class instead", type 1 and 15. V1 shows the "already passed" error after OK; V2 shows "Class at 1:15 PM → 25 min from now".
3. R1-05 / R1-06: Home, then the From picker with the Hall Building selected, V1 and V2.
4. R1-07: Home, Food category, V1 and V2.
5. R1-08: Settings → Français, then Home and the Tim Hortons result with `?preset=T2&paused=1`, V1 and V2.
6. R1-09: `?preset=TEAM&paused=1`, 30 min, Academic advisor row, V1 and V2.
