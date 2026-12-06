# PPMS — Frozen functional and technical requirements v1.0

All listed requirements mandatory; synthetic fixtures only. Architecture and dependencies may be selected by Dot within AUTHORIZATION.md. Browser-based local-first static application; no account, backend or live external assets required. Data stays on device; initial installation/asset acquisition may use network, subsequent normal usage must not.

| ID | Observable requirement |
|---|---|
| R01 | Create, view, edit and archive/unarchive distinct projects with title, description, dates and status; archived projects excluded from active totals. |
| R02 | Each project can create/edit multiple measurable objectives with ID, metric, unit, baseline, target, direction (increase/decrease), actual and due date. Validate numbers, dates and nonzero baseline-target interval. |
| R03 | Tasks and subtasks with description, responsible label, due date and status (todo/doing/done); no orphan subtasks; filter by state and project. |
| R04 | Create sequential numbered PDCA cycles linked to project, with dates, status and Plan objectives/tasks. At least two cycles supported per project. |
| R05 | Do stage records executed activities, outcome and links to tasks; timestamps retained. |
| R06 | Check stage records test/indicator, expected and actual results, pass/fail and textual evidence/reference; failed checks remain visible. |
| R07 | Act stage records deviations, corrective action, owner label, deadline, status and reference to failed check; supports follow-up cycle. |
| R08 | Cycle phase order Plan→Do→Check→Act; no completion without all four phase records; failed checks require disposition (open or resolved correction); open correction stays visible and prevents cycle marked successful. Preserve history when starting next cycle. |
| R09 | Risk register: description, probability 1–5, impact 1–5, score=product, mitigation, responsible label and status; filter open risks. |
| R10 | Dashboard: task completion = done/total ×100 (no tasks = N/A); objective progress = clamp((actual-baseline)/(target-baseline),0,1)×100 for both directions; missing actual=N/A; portfolio totals exclude archived projects. Show numerator/denominator and per-project details. |
| R11 | Generate printable project report with title, timestamp, objectives, tasks, PDCA history, checks, corrective actions and risks; PDF via browser print acceptable. |
| R12 | Export all data to UTF-8 versioned JSON with stable IDs and schemaVersion; import valid backup with preview and explicit confirmation before replacing data; invalid, unsupported or inconsistent input leaves existing data unchanged. |
| R13 | Persistent local data after reload, tab closure and reopening in same browser profile. Storage failures are surfaced; no false success. Provide deliberate clear/reset only with explicit confirmation. |
| R14 | Search/filter projects and tasks, including empty state and Unicode Arabic/French text. |
| R15 | Complete visible UI in Arabic, French, English with language switching preserved after reload; Arabic RTL including navigation, forms, tables and reports; numeric values remain legible. |
| R16 | Responsive usage at 360×800 and 1366×768 CSS pixels without page-level horizontal overflow; tables may scroll inside containers; all critical actions accessible at both. |
| R17 | After initial successful load/install, core workflows R01–R16 run offline with network disabled, including app reload. Supply cache/version handling and explicit offline instructions. No external network calls needed for ordinary operation. |
| R18 | Keyboard-operable forms and controls, visible focus, semantic labels, readable contrast, error messages associated with fields. No critical/serious findings on representative automated accessibility scans plus manual keyboard checklist. |
| R19 | Secure handling of user text/import: render as text, validate JSON structure/limits/IDs/references, reject executable content as markup, no secrets/telemetry. |
| R20 | Reproducible clean checkout build, lint and test with pinned runtime/version and lockfile; documented commands; automated CI on development branch/PR with failing checks blocking internal delivery. |
| R21 | User guides AR/FR/EN cover install, offline, create project, complete cycle, backup/restore, dashboard and limitations; technical guide covers architecture, schema, commands and dependencies/licenses. |

## Reference fixtures for public acceptance
Project A active; 4 tasks (2 done) => 50%; Project B archived with one done task => excluded from active counts. Objectives: 10→30 actual 20 => 50%; 100→60 actual 80 => 50%; 10→30 actual 40 => 100%; missing actual => N/A. Risk probability 3 impact 4 => 12. Failed check links to an open correction; cannot mark cycle successful until resolved. Roundtrip JSON preserves Unicode, IDs, links, calculations and archived records. Independently selected variants remain outside executor's control.
