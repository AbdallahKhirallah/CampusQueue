# CampusQueue: input package for Claude Code (Version 1)

| File / folder | What it gives the AI tool |
|---|---|
| `00_PROMPT_for_Claude_Code.md` | The prompt to paste into Claude Code |
| `01_SPEC.md` | Task flows, screens, expected interactions, calculation rules, exact messages, accessibility targets, simulated features |
| `02_data/` | Representative data + expected results for T1–T3 and boundary cases |
| `03_prototype/` | Final high-fidelity prototype, Output C: Figma frames, screen exports, design system, prototype PDF, plus the C.1 fix screens |
| `04_flows/` | Conceptual model, information architecture, T1–T3 flows, storyboards |
| `05_ACCEPTANCE_CHECKLIST.md` | Definition of "ready for testing" |

Figma (accessible prototype link, Output C): https://www.figma.com/proto/bfbt3hKUHk3KSEakKVQyGm/SOEN-357---Fidelity-Prototypes?node-id=35-4186&page-id=35%3A4088&scaling=scale-down&content-scaling=fixed

**How to use**
1. Make an empty folder, e.g. `campusqueue-v1/`, and unzip this package inside it.
2. Open a terminal in `campusqueue-v1/` and run `claude`.
3. Paste the contents of `00_PROMPT_for_Claude_Code.md` (everything below the line).
4. When it finishes, run the site yourself (`python3 -m http.server 8000` → http://localhost:8000), go through `05_ACCEPTANCE_CHECKLIST.md`, and keep the tag `v1.0` and `versions/CampusQueue_v1.zip` as Version 1.

Note: the Health Services worst case is **83 min** (4 + 60 + 15 + 4). The Task 1 sample sheet said 84, which was a typo.
