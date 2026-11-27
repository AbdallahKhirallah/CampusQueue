# CampusQueue: Build Specification for Version 1

SOEN 357 · Team 180 · Phase 3 input. This spec is based on Output C, the final high-fidelity prototype from Phase 2, plus the C.1 fixes.

**Sources of truth (in priority order)**
1. This spec and the files in `02_data/`. They decide behaviour, numbers and wording.
2. `03_prototype/`: the Figma Output C frames and screen exports. They decide layout and look.
3. `04_flows/`: conceptual model, information architecture, task flows and storyboards.

If the Figma frames disagree with this spec, follow the spec. Phase 2 testing found inconsistent numbers between screens in the Figma prototype (finding F2), and the spec fixes them.

Figma (Output C, SGW Home): https://www.figma.com/proto/bfbt3hKUHk3KSEakKVQyGm/SOEN-357---Fidelity-Prototypes?node-id=35-4186&page-id=35%3A4088&scaling=scale-down&content-scaling=fixed
(Press Play, start from the frame "Main Home".)

---

## 1. Product in one sentence
CampusQueue tells a Concordia student whether a campus service visit (Birks, food, advising, Health Services) fits in the free time before their next class. It adds up walk + wait + service + walk to class, and judges by the **worst case**.

Platform: mobile-first web app, designed at 360 × 640 px, must also work on desktop.

## 2. Essential tasks (must work end to end)

| Task | Scenario (neutral wording used in testing) | Expected result |
|---|---|---|
| **T1 Check if a visit fits** | It is Tue 1:00 PM, you are in JMSB, class at 1:30 PM in CL. Can you visit Birks first? | Birks → **Fits**. Best 15 min, worst 20 min, you have 30. |
| **T2 Find an alternative** | It is Tue 12:10 PM, you are in JMSB, lab at 12:30 PM in Hall. Find somewhere to buy lunch first. | Tim Hortons → **Uncertain** (best 14, worst 25 of 20). "Try instead" shows **LB Café → Fits** (worst 13). Selecting it opens LB Café's own result. |
| **T3 Check an estimate** | Open Health Services. How much can you trust the wait estimate? | Wait **30–60 min**, source **AI prediction from past weeks**, **updated 12 min ago**, link "How estimates work". |

Each task must be completable with **mouse, touch and keyboard only**.

## 3. Screens (information architecture)

Bottom tab bar (icon + label): **Home · Shuttle · Maps**.

| ID | Screen | Contents |
|---|---|---|
| S1 | **Home** | Campus switch (SGW / Loyola). Time card "How much time do you have until next class?" with chips **15 / 30 / 45 min** and **Other** (number field) or **"Use my next class"** (opens S2). Countdown "27 min left". "Updated 1:03 PM · updates every 3 min" + **Refresh** button. **From** field (where you are: building + floor, with suggestions, remembered) and **To** field (next class building). Search box. Category filter chips. Service list: each row shows name, open/closed (icon + word), worst case, and a verdict chip once time is set. |
| S2 | Next class sheet | Class start time, class building. Save / Cancel. Sets available time = class time − now. |
| S3 | **Result** (one per service) | In this order: (1) **verdict** (icon + word + colour) with reason line; (2) **"Try instead"** list *directly under the verdict* when the verdict is Uncertain or Doesn't fit (C.1 fix); (3) **time breakdown**: walk there, wait (range), service, walk to class, best case, worst case, you have; (4) **estimate card**: wait range, source, last update, "How estimates work" link; (5) the line **"Times are estimates. You make the final decision."** (always shown, every service); (6) actions: Report actual wait, Save visit. Food services add: "Eating time is not included. Times cover ordering and picking up your food only." |
| S4 | Report actual wait (sheet) | Range chips (0–5, 5–10, 10–20, 20–40, 40+ min), Send, Cancel. |
| S5 | How estimates work | Sources, what ranges mean, why the worst case decides, AI disclaimer. |
| S6 | Settings | Language EN/FR (EN required, FR may only switch labels), default campus, From location, About estimates. Save gives feedback; Cancel discards. |
| S7 | **Shuttle** tab | Two stops, next departures from each campus with status in words ("on time", "delayed 5 min"), full schedule (scrollable, all rows reachable), shuttle position (simulated). Label: "Simulated in this prototype." |
| S8 | **Maps** tab | Route from the From location to the selected service: a **schematic** map (drawn by the app, no third-party map tiles or screenshots) plus **numbered text directions including the floor**. The text alone must be enough. |

## 4. Interactions (expected behaviour)

- Tapping a time chip selects it (visible selected state, `aria-pressed`), sets available time and recalculates every verdict. Confirmation (polite live region): "Time set: 30 min. Verdicts updated."
- **Other**: numeric field 1–240, validated on submit (messages in §6).
- **Use my next class** → S2. Available time = class start − simulated now.
- Typing in **From** shows suggestions ("JMSB, floor 3"). Choosing one sets it, and it is remembered (localStorage). **To** defaults to the next-class building.
- Search filters the list as you type. No match → empty state M16.
- Tapping a service row → S3. Back returns to Home, keeping time, From/To and scroll.
- In S3, tapping an alternative opens **that service's own S3**.
- Report: Send → disabled while sending (simulated 600 ms) → "Thanks. Your report helps correct future estimates." Cancel changes nothing.
- Save visit → "Visit saved. Find it under Saved visits on Home." Saved visits appear on Home (localStorage).
- **Countdown:** available time decreases by 1 each simulated minute.
- **Auto-update:** every 3 minutes estimates refresh (simulated small drift within each range) and verdicts are recalculated on Home and S3. **Refresh** does it immediately and updates "Updated h:mm". If a verdict changes, highlight that row for one refresh cycle and announce politely: "Tim Hortons changed from Fits to Uncertain." Focus must not move.
- Loading state (S3): skeleton + "Checking estimates…". A dev toggle can force the error state M12 with **Retry**.
- Escape closes sheets and dialogs. Every sheet has Cancel.
- Campus switch to Loyola shows Loyola services. A service on the other campus shows "Loyola · needs the shuttle (see Shuttle tab)" and no verdict.
- **Demo clock:** the app runs on a simulated clock, visible in a small "Demo controls" panel (hidden behind a toggle). Presets load the T1/T2/T3 scenarios and the boundary cases from `02_data/`. Controls: set day/time, ×10 speed, reset to scenario, force load error, set estimate age.

## 5. Calculation rules

```
walkThere  = walk(From building → service building) + floorPenalty
waitBest   = service.wait.min        waitWorst = service.wait.max
svcBest    = service.service.min     svcWorst  = service.service.max
walkToNext = walk(service building → To building)     // 0 if same building

best  = walkThere + waitBest  + svcBest  + walkToNext
worst = walkThere + waitWorst + svcWorst + walkToNext

floorPenalty = 1 min if the From floor is not 0 (stairs or elevator), else 0
walk(a,a) = 0; walk is symmetric; values in 02_data/walking_times.json
Display totals rounded UP to whole minutes; components may show .5.

arrival = now + walkThere
closed  = service not open on that day, or arrival is not before closing time,
          or arrival is before opening time

verdict:
  closed            → "Doesn't fit" + closed message (M-closed)
  worst ≤ available → "Fits"
  best  ≤ available → "Uncertain"      (only the best case fits)
  otherwise         → "Doesn't fit"
```

**Alternatives ("Try instead")**: same category, same campus, open, not the current service. Show those whose verdict is **Fits** first, then Uncertain, sorted by worst case. Hide Doesn't fit. If none: M17 "No other option fits your 20 min."

**Stale estimate**: if `updatedMinutesAgo > 60`, show the warning M14 (icon + text + stripe). Show it only when it is really true. Never show a "sample" warning (C.1 fix).

**Every number on every screen must come from this one calculation.** Home and S3 must never disagree (Phase 2 finding F2).

Check the results with `02_data/scenarios_expected_results.json` and `boundary_cases.json`. All must match exactly.

## 6. Messages (exact text)

| ID | Where | Text |
|---|---|---|
| M1 | Home, no time set | "Add your free time to see what fits." (list shows estimates, no verdicts) |
| M3 | Other: empty | "Enter how many minutes you have, from 1 to 240." |
| M4/M5 | Other: 0 or negative | "Enter at least 1 minute." |
| M6 | Other: > 240 | "Enter 240 minutes or less." (240 itself is valid) |
| M7 | Other: not a number | "Use numbers only, for example 30." |
| M8 | Next class already passed | "That time has already passed. Enter a time after {now}." |
| M9 | Next class, no building | "Choose the building of your next class." |
| M10 | After time set | "Time set: 30 min. Verdicts updated." |
| M11 | S3 loading | "Checking estimates…" |
| M12 | S3 load error | "Couldn't load new estimates. Showing data from {time}." + Retry |
| M13 | Verdict reasons | Fits: "Even in the worst case this takes {worst} min. You have {available}." · Uncertain: "Fits only if the wait is short. Worst case {worst} of {available} min." · Doesn't fit: "Even the best case takes {best} min. You have {available}." |
| M14 | Old estimate | "This estimate is over an hour old (updated {n} min ago) and may be wrong." |
| M15 | Under every verdict | "Times are estimates. You make the final decision." |
| M16 | Search no match | "No services match "{q}". Check the spelling or browse by category." |
| M17 | No alternative | "No other option fits your {available} min." |
| M18 | Report sent | "Thanks. Your report helps correct future estimates." |
| M19 | Report failed | "Couldn't send your report." + "Try again" (selection kept) |
| M20 | Saved | "Visit saved. Find it under Saved visits on Home." |
| M22 | Footer | "Sample prototype for learning and educational purposes. Times and estimates are simulated." |
| M23 | Food results | "Eating time is not included. Times cover ordering and picking up your food only." |
| M24 | From field | Label "From (where you are now)", placeholder "Building and floor, for example JMSB, floor 3" |
| M25 | From empty | "Enter where you are, for example JMSB, floor 3." |
| M26 | Tab bar | "Home", "Shuttle", "Maps" (icon + word) |
| M27 | Shuttle | "Next departures" · "1:10 PM · on time" · "1:15 PM · delayed 5 min" · "Position is simulated in this prototype." |
| M28 | Other-campus service | "Loyola · needs the shuttle (see Shuttle tab)" |
| M29 | Home | "Updated 1:03 PM · updates every 3 min" + Refresh |
| M30 | Verdict changed | "{Service} changed from {old} to {new}." (polite live region) |
| Closed | Closed at arrival | "Closes at 5:00 PM. Next open tomorrow at 10:00 AM." / "Closed today. Next office hours: Thursday at 2:00 PM." |

Errors appear **next to their field**, are linked with `aria-describedby`, and focus moves to the field.

## 7. Visual design
- Follow the Figma Output C frames (`03_prototype/figma_hifi_C/`). Primary blue `#2B44B8`, white cards, rounded corners, bottom tab bar.
- Verdict chips: **✓ Fits** (green tint), **? Uncertain** (amber tint), **✕ Doesn't fit** (red tint). Always icon + word + colour, never colour alone.
- System font stack, 4-pt spacing, cards with 12 px radius.

## 8. Accessibility targets (must be checkable)
A1 Text contrast ≥ 4.5:1 · A2 Non-text contrast ≥ 3:1 · A3 Touch targets ≥ 44 × 44 px (design at 48) · A4 Verdicts and open/closed readable in greyscale · A5 Everything works by keyboard (Tab, Enter, Space, Escape) · A6 Visible focus ring, 3 px · A7 Every control has a meaningful accessible name (Phase 2 found links read as "Rectangle 14", so use real buttons and links with text) · A8 Error next to its field · A9 Verdict within 3 taps/clicks from Home at 360 px (T1 = 2) · A10 Reflows at 320 px and 200 % zoom, no horizontal scroll · A11 Maps: text directions carry all the information · A12 Verdict changes are announced in a polite live region without moving focus · A13 Shuttle status in words; tabs have icon + label.
Use semantic HTML, `lang="en"`, a skip link, headings in order, and `prefers-reduced-motion`.

## 9. What is simulated (must be visible in the app and documented)
- All wait estimates, service times, hours and the "AI prediction" (fictional data from `02_data/`). There is no real AI and no backend.
- The clock (demo clock with presets).
- Estimate drift on refresh, and the load-error state.
- Shuttle departures, delays and position.
- Map: schematic drawing, not real geography.
- Report wait / Save visit: stored only in the browser (localStorage). Nothing is sent anywhere.
- Language FR: labels only (if implemented).
- "LB Café" and "Loyola Café" are fictional. Real building names are used only so the scenarios feel familiar.

## 10. Known problems in the Figma prototype that V1 must fix (Phase 2 findings)
F1 the time chips, location and search fields did not accept input · F2 numbers disagreed between Home and the result · F3 Tim Hortons had no estimate details · F4 alternatives and Health actions did not open · F5 settings were not retained and Refresh had no visible effect · F6 the shuttle schedule was clipped and did not scroll · F7 generic control names and inactive controls.
