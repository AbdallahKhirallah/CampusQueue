# What is simulated in CampusQueue Version 1

Nothing in this prototype is live. There is no backend, no real AI and no network request. All of these are labelled in the app: the footer says “Times and estimates are simulated” and the status bar says “Fictional sample data”.

| Feature | How it is simulated | What a real version would need |
|---|---|---|
| Wait estimates and “AI prediction from past weeks” | Fixed ranges from `data/services.json`. The label says “AI prediction”, but no model exists. | A prediction service trained on real queue data, with an API and an update timestamp |
| “Posted by staff” (advisor) | A fixed value in the sample data | A staff-facing tool for posting waits |
| Service times, opening hours, building floors | Sample data. LB Café and Loyola Café are fictional; real building names are used only so the scenarios feel familiar. | Official hours and service data from Concordia |
| Walking times | Fixed minutes between building entrances (`data/walking_times.json`), +1 min if you start above the ground floor. EV↔CL has no value, so that route shows “no walking time in the sample data” and no verdict. | Real campus routing (indoor tunnels, elevators) |
| Clock | A demo clock with presets, pause and ×10 speed. The countdown follows the simulated minutes. | The device clock |
| Auto-update every 3 min / Refresh | Recomputes verdicts and applies a small, fixed drift within each original wait range: the cycle narrows the range by 1 min at the top, then at the bottom, then restores it. It resets the estimate’s “updated” time. | Polling or push updates from the estimate service |
| Load error (M12) | Forced from Demo controls; Retry works | Real network error handling |
| Old-estimate warning (M14) | The estimate age can be set from Demo controls (e.g. 75 min) | Real timestamps |
| Report actual wait | Stored only in this browser (`localStorage`); sent after a simulated 600 ms delay. “Force report failure” shows M19. | A backend that collects reports and feeds the model |
| Save visit | `localStorage` only | Account storage |
| Settings (default campus, From) | `localStorage` only | Account storage |
| Location (From field) | Typed by the user; no GPS | Optional device location, with consent |
| Shuttle departures, delays, position | Generated from `data/shuttle_simulated.json`: Loyola every 15 min from 7:30 AM to 7:00 PM, SGW 5 min earlier, with a fixed pattern of 5-min delays (e.g. 1:10 PM on time, 1:15 PM delayed 5 min). Position is worked out from the last departure and a 30-min ride. | Concordia’s real schedule and live bus positions |
| Map | A schematic drawn by the app, not to scale and not real geography. No map tiles. | Real indoor and outdoor maps |
| French | Switches a few labels only (tabs, headings, buttons, verdict words). Messages stay in English. | Full translation |
