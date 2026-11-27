# Testing readiness: Version 1

Checked on November 27, 2026 against `CampusQueue_ClaudeCode_Input/05_ACCEPTANCE_CHECKLIST.md`.
Method: `node --test` (unit), plus `tests/smoke.mjs`, an automated walk-through in headless Google Chrome 158.0.8127.38  at 360 × 640, 320 px and 180 px (= 360 px at 200 % zoom), served with `python3 -m http.server 8000`. Run twice in a row; both runs passed in full.

**Result: every checklist item passes.** It has not yet been checked by hand on a real phone, Safari or Firefox (see Known limitations).

## Checklist

| Area | Item | Result | Evidence |
|---|---|---|---|
| Runs | Loads at http://localhost:8000 with no console errors | Pass | smoke: “No console errors” |
| Runs | Works offline (no external requests) | Pass | smoke: “No external requests”; no CDNs, fonts or map tiles in the code |
| Runs | `node --test` passes | Pass | 22/22 below |
| T1 | Preset T1 → 30 min → Birks ✓ Fits; best 15, worst 20, you have 30; exact reason; 2 clicks after the preset | Pass | smoke T1 checks; unit “scenario T1” |
| T2 | Tim Hortons ? Uncertain 14/25 of 20; “Try instead” directly under the verdict with LB Café ✓ Fits (worst 13); opens LB Café’s result; eating note on both | Pass | smoke T2 checks |
| T3 | Health: wait 30–60, “AI prediction from past weeks”, “updated 12 min ago”, link opens S5, ✕ Doesn’t fit 53/83 of 45, no stale warning | Pass | smoke T3 checks |
| Keyboard | T1–T3 with Tab / Enter / Space / Escape | Pass | smoke “Keyboard-only T1”, “Escape closes sheet”, “Focus returns to opener”. T2 and T3 use the same link and button elements. |
| Numbers | Home row and Result always agree | Pass | smoke compares 4 services; one shared `calc.js` |
| Numbers | Boundaries: 20 → Fits, 19 → Uncertain, 14 → Doesn’t fit, 4:58 PM closed, Wednesday advisor closed, 75-min-old → M14 | Pass | unit + smoke |
| Numbers | Other-minutes validation: empty, 0, −5, 300, “abc” give the exact messages next to the field; 240 accepted | Pass | unit + smoke (also checks focus and aria-describedby) |
| Numbers | Next class in the past → M8; no building → M9 | Pass | unit + smoke |
| Interactions | Chips show selected state; search filters; “parking” → M16 | Pass | smoke |
| Interactions | From suggestions (datalist); From remembered after reload; From empty → M25 | Pass | smoke |
| Interactions | Countdown decreases; Refresh updates “Updated h:mm”; verdict change highlighted and announced (M30) without moving focus | Pass | smoke: at ×10, Birks changes Fits → Uncertain at 19 min left and focus stays in Search |
| Interactions | Report: Send disabled while sending → M18; Cancel changes nothing | Pass | smoke |
| Interactions | Save visit → M20, shown on Home after reload | Pass | smoke |
| Interactions | Settings: default campus and From saved; Cancel discards | Pass | smoke |
| Interactions | Shuttle: both stops, next departures with status in words, full schedule scrolls to the last row (7:00 PM), “simulated” label | Pass | smoke |
| Interactions | Maps: schematic route + numbered text directions with floors | Pass | smoke |
| Interactions | Loyola: other-campus service shows M28 | Pass | smoke |
| Interactions | Forced load error → M12 with working Retry | Pass | smoke |
| Accessibility | Every control has a meaningful accessible name | Pass | smoke scans all controls on Home, Result, Shuttle, Maps |
| Accessibility | Visible focus (3 px ring) on every control; Escape closes sheets | Pass | `:focus-visible` rule; native `<dialog>` |
| Accessibility | Verdicts readable in greyscale (icon + word) | Pass | ✓ / ? / ✕ + word; open/closed as ● / ○ + word |
| Accessibility | Targets ≥ 44 px; no horizontal scroll at 320 px or 200 % zoom | Pass | smoke at 320, 360 and 180 px. A Back link that measured 34 px was found and fixed. |
| Accessibility | Text contrast ≥ 4.5:1 | Pass | pairs below |
| Docs | README, SIMULATED.md, TESTING_READINESS.md, CHANGELOG | Pass | this folder |
| Docs | `versions/CampusQueue_v1.zip`, footer shows “Version 1” | Pass | zip; footer |
| Docs | Git tag `v1.0` | To do | Run `git tag v1.0` after you commit |

## Contrast pairs checked (WCAG 2.x formula)

| Text / element | Background | Ratio |
|---|---|---|
| Ink #1A1C24 | Surface #FFFFFF | 17.0:1 |
| Muted #4F5566 | Background #F5F6F8 / Surface #FFFFFF | 6.9:1 / 7.4:1 |
| Primary #2B44B8 (links, buttons) | Surface / Background | 8.0:1 / 7.4:1 |
| White | Primary #2B44B8 | 8.0:1 |
| Fits #14532D | #E3F3E8 | 7.9:1 |
| Uncertain #7A4100 | #FFF1D6 | 7.3:1 |
| Doesn’t fit #8C1D18 | #FCE7E5 | 7.7:1 |
| Neutral #3D4250 | #ECEEF2 | 8.6:1 |
| Error #A4231C | Surface | 7.4:1 |
| Ink | Selected chip #E8ECFA | 14.4:1 |
| Muted | Changed-row highlight #FFF8E6 | 7.0:1 |
| Muted | Disabled button #E4E6EB | 6.0:1 |
| Field border #767C8C (non-text, A2 ≥ 3:1) | Surface | 4.2:1 |

## Unit test output (`node --test`)

```
✔ scenario T1: birks -> Fits (15/20) (3.181417ms)
✔ scenario T2: timhortons -> Uncertain (14/25) (0.210416ms)
✔ scenario T2-alt: lbcafe -> Fits (11/13) (0.237667ms)
✔ scenario extra: advisor -> Fits (40/50) (0.21275ms)
✔ scenario T3: health -> Doesn't fit (53/83) (0.228334ms)
✔ T2: Try instead lists LB Café first with Fits (worst 13) (0.294333ms)
✔ T3: Health estimate fields (1.032083ms)
✔ boundary: Birks, 20 min free -> Fits (0.120875ms)
✔ boundary: Birks, 19 min free -> Uncertain (0.096125ms)
✔ boundary: Birks, 14 min free -> Doesn't fit (0.156917ms)
✔ boundary: Birks at Tue 16:58 -> closed message (0.275792ms)
✔ boundary: Advisor on Wednesday -> closed message (0.131291ms)
✔ boundary: estimate 75 min old -> M14 (0.07625ms)
✔ floor penalty: From floor 3 adds 1 min (0.915166ms)
✔ Other minutes validation (M3–M7) (0.21375ms)
✔ Next class validation (M8, M9) (0.15ms)
✔ parseFrom (0.189625ms)
✔ Loyola service on SGW campus -> no verdict (M28 shown by UI) (0.073958ms)
✔ No time set -> estimates without verdict (M1) (0.065625ms)
✔ drift stays within the original range (0.096083ms)
✔ formatTime (0.057625ms)
✔ Missing walking time (EV–CL not in sample data) -> no verdict, not a guess (0.057208ms)
ℹ tests 22
ℹ pass 22
ℹ fail 0
```

## Smoke test output (`node tests/smoke.mjs`)

```
PASS  Loads with sample data
PASS  M1 shown when no time set
PASS  Chip selected state (aria-pressed)
PASS  M10 confirmation
PASS  T1 Home: Birks Fits, worst 20
PASS  T1 Result: Fits + M13 reason
PASS  T1 Result: best 15 / worst 20 / you have 30
PASS  M15 under verdict
PASS  T2 Home: Tim Hortons Uncertain
PASS  T2 Result: Uncertain 14/25 of 20
PASS  T2 "Try instead" directly under the verdict  (Try instead)
PASS  T2 LB Café listed as Fits (worst 13)
PASS  M23 eating note on Tim Hortons
PASS  T2 alternative opens LB Café result (Fits, 11/13)
PASS  M23 eating note on LB Café
PASS  T3 wait 30–60, AI prediction, 12 min ago
PASS  T3 Doesn't fit 53/83 of 45
PASS  T3 no stale warning
PASS  "How estimates work" opens S5
PASS  Boundary B20: Birks → Fits
PASS  Boundary B19: Birks → Uncertain
PASS  Boundary B14: Birks → Doesn't fit
PASS  Boundary 4:58 PM → closed message
PASS  Boundary Wednesday advisor → closed message
PASS  Boundary 75-min-old estimate → M14
PASS  Extra: advisor Tue 2:00 PM → Fits 40/50
PASS  Home row and Result agree (verdict + worst)
PASS  Other validation: exact messages next to field, focus moves, aria-describedby
PASS  240 accepted
PASS  Next class in the past → M8
PASS  No building → M9
PASS  Next class 1:30 PM in CL → 30 min left
PASS  Search "parking" → M16
PASS  Search filters
PASS  From remembered after reload
PASS  From empty → M25
PASS  Countdown + verdict change announced (M30)
PASS  Changed row highlighted
PASS  Focus did not move on verdict change
PASS  Refresh updates "Updated h:mm"  (1:00 PM → 1:01 PM)
PASS  Report: Send disabled before choosing
PASS  Report: disabled while sending
PASS  Report: M18
PASS  Escape closes sheet
PASS  Focus returns to opener
PASS  Save visit → M20
PASS  Saved visit on Home after reload
PASS  Settings Cancel discards
PASS  Settings default campus saved
PASS  Loyola: Loyola Café shows M28 from SGW
PASS  Shuttle: two stops, next departures in words, simulated label  (Shuttle SGW ↔ Loyola · sample schedule and simulated position. Simulated in this prototype. Stops SGW · Hall Building, 1455 De Maisonneuve Blvd W Loyola · Chapel, 7137 Sherbrooke St W About 30 min ride · Mon–Fri Next departures From SGW 1:10 PM · on time in 10 min 1:25 PM · on time in 25 min From Loyola 1:00 PM · on time in 0 min 1:15 PM · delayed 5 min in 20 min Full schedule › Where is the shutt)
PASS  Full schedule scrolls to the last row
PASS  Maps: schematic + numbered directions with floors
PASS  Forced load error → M12
PASS  Retry works
PASS  Keyboard-only T1 (Tab/Enter)
PASS  320px #/: names, ≥44px targets, no horizontal scroll
PASS  320px #/service/timhortons: names, ≥44px targets, no horizontal scroll
PASS  320px #/shuttle: names, ≥44px targets, no horizontal scroll
PASS  320px #/maps: names, ≥44px targets, no horizontal scroll
PASS  360px #/: names, ≥44px targets, no horizontal scroll
PASS  360px #/service/timhortons: names, ≥44px targets, no horizontal scroll
PASS  360px #/shuttle: names, ≥44px targets, no horizontal scroll
PASS  360px #/maps: names, ≥44px targets, no horizontal scroll
PASS  200 % zoom (180 css px): no horizontal scroll on Home, Result, Shuttle, Maps
PASS  No console errors
PASS  No external requests (offline)

67/67 checks passed
```

## Browsers checked

- Google Chrome (headless), Google Chrome 158.0.8127.38 , macOS: automated, as above.
- Not yet checked: Safari on iPhone, Firefox, Chrome on Android, screen readers (VoiceOver/NVDA). **[Team: check by hand on the testing phone before Round 1.]**

## Known limitations

- **Data gap:** `walking_times.json` has no EV↔CL pair. With To = CL (the T1 and team-session presets), the Academic advisor row shows “no walking time in the sample data for this route” and no verdict, instead of a guessed number. Adding the pair to the data fixes it (Version 2).
- The task scenarios in the package use To = JMSB for T3 (Health worst case 83). With To = CL or H, the same visit gives a different total (e.g. 84 with To CL, 82 with To H), because the walk to class differs. This is correct, not a defect.
- When the clock runs, the countdown and the 3-minute auto-update change values during a session (by design, spec §4). Use `&paused=1` for repeatable test sessions.
- French changes labels only.
- Screen-reader announcements were checked in the DOM (live region text), not with a real screen reader.
