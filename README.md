# CampusQueue

Mobile-first web app for Concordia students: *Can I get this done before my next class?*
Built from the Phase 2 high-fidelity prototype (SOEN 357) with React, TypeScript, Vite, Tailwind CSS and Lucide icons.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
```

To test on a phone, connect it to the same Wi-Fi network as your computer and open the **Network** URL that Vite prints (for example `http://192.168.x.x:5173`).
On a desktop browser the app is shown inside a phone-sized frame. For a true mobile view, open Chrome DevTools' device toolbar (Cmd/Ctrl + Shift + M).

Other scripts: `npm run build` (typecheck + production build), `npm run preview`, `npm run lint`.

### Demo clock

Open/closed status and the shuttle tracker use the real time. To demo at any hour, add these to the URL:

- `?time=12:50`: start the app clock at 12:50 (it keeps ticking).
- `&day=2`: jump to a weekday (0 = Sunday … 6 = Saturday).

Example: `http://localhost:5173/?time=12:50&day=2`

## Screens

| Screen | What works |
| --- | --- |
| **Home** | SGW/Loyola toggle; 15/30/45 min chips; ⊕ custom time dialog (class start time, or a duration via the clock icon) with validation; "from / to" building pickers with simulated *Use my current location*; search; live Fits / Maybe / No fit badges; refresh; settings |
| **Settings** | EN/FR language (whole UI), default campus, About estimates, Cancel/Save (saved in localStorage) |
| **Service detail** | Hours, status banner (fits / uncertain / doesn't fit), time breakdown, AI prediction, alternatives, *Report the actual wait*, *Save the visit* |
| **Shuttle** | Rules and Regulations, bus stops, collapsible Mon–Thu departure table (next departure highlighted), live shuttle tracker map |
| **Maps** | Campus map with service pins colored by fit status, your location and next-class pin, tap a pin for a summary, then *View details* |

## How a fit is computed

`best = walk to service + shortest predicted wait + service time + walk to class` (worst case uses the longest predicted wait).

- **Fits**: worst case ≤ time available.
- **Maybe**: only the best case fits.
- **No fit**: the service is closed, closes before you'd be served, or even the best case doesn't fit.

Walking times come from real building coordinates. The code is in `src/lib/estimate.ts`.

## Project structure

```
src/
  data/        mock buildings, services, shuttle schedule
  lib/         time/hours, geo math, fit estimate, shuttle simulation, i18n (EN/FR)
  state/       app context (campus, time, route, predictions, settings, saved visits)
  components/  reusable UI (BottomNav, CampusToggle, FitBadge, StatusBanner, BottomSheet, TileMap…)
  pages/       Home, ServiceDetail, Shuttle, Maps
```

## Simulated (no backend)

- **Wait predictions** come from each service's typical range × a time-of-day crowd factor (lunch and class changes are busier), plus a little randomness. Refresh re-runs the prediction.
- **Report the actual wait** blends your report into that service's prediction for the current session only.
- **Use my current location** waits briefly, then picks the nearest campus building to a fixed mock position.
- **Shuttle tracker** buses are placed along an approximate route according to the published schedule (25-minute trips).
- **Saved visits and settings** are kept in localStorage on this device.
- **Map tiles** come from OpenStreetMap and need an internet connection. Everything else works offline.
