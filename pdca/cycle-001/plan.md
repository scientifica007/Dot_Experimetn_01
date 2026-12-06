# Cycle 001 · PLAN · M1 feasibility
Launch: 2026-12-06T21:02:11.468341Z. Deadline: 2026-12-20T21:02:11.468341Z.
Baseline: 10922f4cfbdf541612a919418c4a1fda04c5431d; target: dot/development.
   
Choose static native ES modules and semantic HTML/CSS, no runtime libraries or external assets, a same-origin app-shell service worker, and validated versioned JSON persisted atomically to one localStorage key. Use a separate language preference key. Separate domain invariants, UI rendering, locale dictionaries, build/serve tooling, and the service worker. Render text via DOM text properties. Avoid implying browser storage is a backup.

## Milestone test map
| Milestone | Requirements | Planned check |
|---|---|---|
| M1 | R17 R18 R20 feasibility only | Clean locked tool install, loopback browser probe, offline reload, Arabic RTL/keyboard, axe. |
| M2 | R01 R02 R03 R13 R14 | Domain fixtures and real UI creation/edit/archive, project/task filtering, reopening and error handling. |
| M3 | R04–R09 | Two-cycle trace, out-of-order rejection, linked activities and failed-check correction, open/resolved state, risk bounds. |
| M4 | R10 R11 R12 R19 | Frozen calculation fixtures, report/print, backup preview, cancel, round-trip and invalid import cases. |
| M5 | R15–R18 | Locale inventory; Arabic screenshots, fixed viewports, offline workflows with reload, accessible names/errors, keyboard and axe. |
| M6 | R20 R21 and AC-001–013/015 | Clean checkout, lint/build/tests, line and statement coverage ≥85%, branches reported, exact-head CI, three guides and final evidence. |

Exit M1 on verified scoped repository access and feasibility checks, with limitations logged. No product acceptance credited by the probe. AC-014 stays externally pending. On browser package failure, find another authorized free acquisition route or CI without changing acceptance criteria.
