# Changelog

## Version 1 (v1.0): 2026-11-27

First runnable version, generated with Claude Code from the input package `CampusQueue_ClaudeCode_Input/` (spec, data, Output C prototype, flows).

- Essential tasks T1 (check if a visit fits), T2 (find an alternative) and T3 (check an estimate) work end to end with mouse, touch and keyboard.
- Screens S1–S8: Home, next-class sheet, Result, report-wait sheet, How estimates work, Settings, Shuttle and Maps.
- One pure calculation module (`src/calc.js`) is used by every screen, so Home and Result always agree (fixes Phase 2 finding F2).
- Exact messages M1–M30 and the closed messages. “Try instead” sits directly under the verdict, and the old-estimate warning appears only when it is true (C.1 fixes).
- Simulated clock, auto-update every 3 min with verdict-change announcements, and Demo controls with presets for T1–T3 and every boundary case.
- Accessibility targets A1–A13: semantic HTML, skip link, live regions, 44 px targets, 3 px focus ring, reflow at 320 px and 200 % zoom.
- Fixes Figma prototype problems F1–F7 (inputs that did not work, inconsistent numbers, missing estimate details, dead links, settings not kept, clipped shuttle schedule, generic control names).
- Tests: 22 unit tests (`node --test`) and a 67-check browser smoke test.
