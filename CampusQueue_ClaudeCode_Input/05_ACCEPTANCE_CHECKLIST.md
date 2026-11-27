# Acceptance checklist: "ready for testing" (Version 1)

Every item must pass before Version 1 is tagged. Record Pass/Fail in `TESTING_READINESS.md`.

## Runs
- [ ] `python3 -m http.server 8000` → http://localhost:8000 loads with no console errors.
- [ ] Works offline (no external requests in the Network tab).
- [ ] `node --test` passes.

## Essential tasks
- [ ] **T1** (preset Tue 1:00 PM, From JMSB floor 0, To CL): click 30 min → Birks row shows ✓ Fits → open Birks: best 15, worst 20, you have 30, reason "Even in the worst case this takes 20 min. You have 30." Reached in 2 clicks after the preset.
- [ ] **T2** (preset Tue 12:10 PM, To Hall, 20 min): Tim Hortons = ? Uncertain, best 14 / worst 25. "Try instead" sits **directly under the verdict** and lists LB Café ✓ Fits (worst 13). Clicking it opens LB Café's result. The eating-time note is shown on both.
- [ ] **T3** (preset Tue 12:00 PM): Health Services shows wait 30–60 min, "AI prediction from past weeks", "updated 12 min ago", the "How estimates work" link opens S5, verdict ✕ Doesn't fit (best 53 / worst 83 of 45). No stale warning is shown.
- [ ] T1–T3 work with the keyboard only (Tab / Enter / Space / Escape).

## Numbers and rules
- [ ] Home row and Result screen always show the same verdict and worst case.
- [ ] Boundary cases from `boundary_cases.json`: 20 → Fits, 19 → Uncertain, 14 → Doesn't fit, 4:58 PM → closed message, Wednesday advisor → closed message, 75-min-old estimate → warning M14.
- [ ] Other-minutes validation: empty, 0, −5, 300, "abc" each show their exact message next to the field. 240 is accepted.
- [ ] Next class in the past → M8. No building → M9.

## Other interactions
- [ ] Time chips show a selected state. Search filters. "parking" → M16.
- [ ] From field suggestions work. From is remembered after reload.
- [ ] Countdown decreases. Refresh updates "Updated h:mm". A verdict change is highlighted and announced (M30) without moving focus.
- [ ] Report wait: Send disabled while sending → M18. Cancel changes nothing.
- [ ] Save visit → M20 and appears on Home after reload.
- [ ] Settings: default campus and From are saved. Cancel discards.
- [ ] Shuttle tab: both stops, next departures with status in words, full schedule scrolls to the last row, "simulated" label.
- [ ] Maps tab: schematic route + numbered text directions with floors, from From to the selected service.
- [ ] Loyola campus: other-campus service shows M28.
- [ ] Forced load error shows M12 with a working Retry.

## Accessibility
- [ ] Every control has a meaningful accessible name (none read "Rectangle", "button" or an icon file name).
- [ ] Visible focus on every control. Escape closes sheets.
- [ ] Verdicts readable in greyscale (icon + word).
- [ ] Targets ≥ 44 px. No horizontal scroll at 320 px or 200 % zoom.
- [ ] Contrast of text ≥ 4.5:1 (list the colour pairs checked).

## Documentation
- [ ] README with run instructions. SIMULATED.md. TESTING_READINESS.md. CHANGELOG (Version 1).
- [ ] Git tag `v1.0` and `versions/CampusQueue_v1.zip` exist. Footer shows "Version 1".
