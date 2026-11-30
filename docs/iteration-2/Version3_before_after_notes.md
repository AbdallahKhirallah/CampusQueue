# Version 2 → Version 3: before/after notes for the report

"Before" = Version 2 (tag `v2.0`), "After" = Version 3 (tag `v3.0`). These notes describe the design change only. Whether trust or other outcomes changed is decided by the Round 3 results.

| Finding | Screen affected | Before (Version 2) | After (Version 3) | How the team checks it in Round 3 |
|---|---|---|---|---|
| R2-01 | Result screen, "Try instead" | Listed every open alternative that was Fits or Uncertain, Fits first. Under Tim Hortons (Uncertain, T2) it listed LB Café and GM Deli (Fits) and EV Snack Bar (Uncertain). | Only better verdicts. Uncertain → Fits only (LB Café, GM Deli). Doesn't fit → Fits, then a separate "Might fit" heading. Fits → no section. | No participant questions the suggestions |
| R2-02 | Result screen, "How this is calculated" | Explained the formula, the source, "updated X min ago" and that data is simulated. Nothing said that waits vary from day to day, and no reports were shown. | A plain-words note: waits vary from day to day, the range is the usual spread, the verdict uses the longest wait to stay on the safe side, and you decide. Below it, "Recent student reports (sample data)" with three reports and their times. | Trust average ≥ 4, with at least one reason no longer about day-to-day accuracy |
| R2-03 | Home, Saved visits | Rows were links only. To unsave, open the visit and use the button at the bottom. | Each row has a remove (×) button. The removed row shows "… removed." with Undo, which restores it. | Removed in one step, restored with Undo, works with the keyboard |
| R2-04 | Maps tab, SGW and Loyola | Only service pins, the user's position and the next-class pin. | Main buildings shown as grey labelled squares (code + name), distinct from the round service pins. SGW: MB, H, LB, EV, GM, CL, ER, FB, GN. Loyola: AD, CC, SC, SP, VL, CJ. | Main buildings visible on both maps; service pins and routes unchanged |
| Team request | Home (From/To) and Maps, Loyola | Only the Administration Building on Loyola. | Central Building, Student Centre, Science Pavilion, Vanier Library and Communication & Journalism restored (from the first version of the website), selectable with floors and shown on the map. | Loyola From/To lists six buildings |
| Team request | Maps, Destination list | Only services could be chosen. | Services and Buildings groups; a building shows walking directions and the services inside. | Any building can be chosen as destination |

## Screenshots to take for the report (same link and steps on `v2.0` and `v3.0`)

Version 3 screenshots taken on November 29, 2026 are in `Phase3_Docs/V3_evidence/screenshots/`. Version 2 ones are in `V2_evidence/screenshots/`. Still to take for exact pairs on `v2.0`:

1. R2-01: `?preset=T2&paused=1`, open Tim Hortons, "Try instead" card (V2 shows EV Snack Bar as Uncertain; V3 does not).
2. R2-01: `?preset=TEAM&paused=1`, To = Hall Building, Other = 13 min, open Tim Hortons (Doesn't fit): V2 list vs V3 Fits + "Might fit".
3. R2-02: any result, the "How this is calculated" card.
4. R2-03: Home with two saved visits, Saved visits expanded; V3 also after pressing × (Undo row).
5. R2-04: Maps tab on SGW and on Loyola.
