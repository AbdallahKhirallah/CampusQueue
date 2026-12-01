# What is simulated in CampusQueue (Version 4, final)

CampusQueue is a front-end prototype with no backend and no database. Nothing in it is live or real. The website says so on Home (footer) and on every result screen ("How this is calculated" → "all times and estimates are simulated sample data").

| What | How it is simulated | Changed in Versions 2–4 |
|---|---|---|
| Services, hours, wait and service ranges | Fixed sample data in `src/data/services.ts`, from the team's input package. LB Café, Loyola Café, EV Snack Bar and GM Deli are fictional and labelled "(sample name)". | EV Snack Bar and GM Deli added (R1-07) |
| Wait estimate source | Each service says "AI prediction from past weeks + student reports (simulated)" or "Posted by staff (simulated)". There is no AI and no report data: the range is the sample value. | Source shown with "(simulated)" and explained on the result screen (R1-02) |
| "Updated X min ago" | Each service starts with a sample age (for example 4 min). The age grows with the app clock and resets on Refresh or the 3-minute auto-update. Over 60 min shows the M14 warning. | Explained on the result screen (R1-02) |
| Changes on Refresh / auto-update | **Test session** (a `?preset=`, the `?time=` test link, or `&paused=1`): the waits never change, so every load and refresh shows the same numbers. **Live clock** (no URL parameters): each refresh moves the range by at most 1 min, always inside the sample range. No random numbers are used anywhere. | Yes (R1-04). Version 1 drifted in test sessions too. |
| Walking times | Fixed sample minutes between building entrances (`src/data/walking.ts`), +1 min when starting above the ground floor. SGW values are from the team's input package; Loyola values are estimated from map distance (about 70 m/min + 1 min). | EV ↔ CL = 4 min added (R1-09). Version 3: Loyola values added |
| Buildings and floors | Sample positions and floor counts (`src/data/buildings.ts`). Floors are used only for the From floor picker. | Floors new (R1-05). Version 3: Loyola buildings CC, SC, SP, VL, CJ restored |
| Clock | `?time=HH:MM&day=D` or a preset sets the app clock; `&paused=1` freezes it; `&speed=N` runs it N× faster. Without parameters the real time is used. An explicit `time`/`day` in the URL wins over a preset's clock. Demo controls show the demo clock ("Demo clock: Tuesday, 2:00 PM"). | Version 4 (R3-05): URL time wins over a preset; more time spellings; demo clock shown |
| Use my current location | Waits 1 s, then picks the campus building nearest a fixed mock position (ground floor). | Floor now resets to ground (choose another floor in the picker) |
| Recent student reports | Three fixed sample reports per service (`sampleReports` in `src/data/services.ts`), each inside the service's sample wait range. Their age counts from the app clock at load ("12:04 PM (6 min ago)"). Labelled "Recent student reports (sample data)". | New in Version 3 (R2-02). Version 4: inside a section closed by default (R3-03) |
| Map landmarks | Main campus buildings drawn at approximate positions (`src/data/buildings.ts`), with no verdicts. SGW extras (ER, FB, GN) are not in From/To and have no walking times. Loyola buildings (AD, CC, SC, SP, VL, CJ) are all selectable. | New in Version 3 (R2-04); Loyola buildings restored in Version 3 |
| Report the actual wait | Shows a confirmation only. Nothing is sent or stored. The report does not change any estimate and does not appear under Recent student reports. | No |
| Refresh failure (M12), report failure (M19) | Forced from Demo controls. | No |
| Shuttle times, delays and tracker | Simulated schedule (every 15 min, Mon–Fri) with fixed sample delays and 30-min trips. Bus positions are simulated. | No |
| Map tiles | Real OpenStreetMap tiles (internet needed). Routes are straight lines between building points. | No |
| Settings, route and saved visits | Kept in this browser's localStorage only. | No |

Version 4 adds no new simulated data. The Uncertain threshold (R3-01) and the worst-case sum (R3-02) are calculated from the same sample numbers as the verdict. The "simulated sample data" note stays visible on every result, in "About this estimate".
