# PPMS 1.0.0 · User guide

## Install and use offline
With Node 24.22.3 and npm 11.19.1, open a terminal from a PPMS checkout:
```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm start
```
Open http://127.0.0.1:8765 in a current Chromium-family browser. The first dependency installation requires internet; the application itself has no external resources. Wait for **Offline ready** before relying on the cache. After that, normal work and reloads work without internet in the same browser profile and on that exact address and port. To install a newer build, save a backup, serve the new files, close the previous PPMS tabs and reopen the same address.

## Projects, objectives and tasks
Choose **New project**, enter dates and status, and save. Select **Open** to manage it. Enter each objective's measure, unit, baseline, target, direction, due date and optionally its actual value. Assign a responsible label and due date to tasks and subtasks. Use search, project and task-state filters; archiving hides a project from active totals without deleting data.

## Complete a PDCA cycle
1. **Plan:** create a cycle with dates, notes, at least one existing objective and an existing task.
2. **Do:** advance and record an activity linked to a Plan task, with its outcome.
3. **Check:** compare expected and actual results and record the outcome and evidence.
4. **Act:** assign a correction for each failed check and enter Act notes. You can complete the cycle with documented open corrections, but it is not successful until they are resolved. Start a follow-up cycle once the preceding one is complete.

Use **Risks** to record 1–5 probability and impact and a mitigation. The score is their product.

## Dashboard and reports
The portfolio excludes archived projects. Task completion is done divided by total, including subtasks, with N/A when there are none. Objective progress is the actual distance from baseline toward the target, clamped to 0–100%; missing actual gives N/A. In an open project, choose **Project report → Print or save PDF**.

## Backup, restore and limitations
Choose **Export JSON** and save the file, or copy the read-only JSON text to a UTF-8 file if downloads are blocked. Choose a backup file, review the record counts and confirm replacement only if you want to overwrite all local project data. Cancel leaves data untouched. Reset likewise requires confirmation. Keep backups outside the browser.

Data is local to the current browser profile and address. No sync, accounts or collaboration. Private browsing, profile resets, browser eviction and quota limits can affect persistence. Avoid editing the same project state in several open tabs; the last writer can overwrite changes. The interface was tested in Chromium at 360×800 and 1366×768; printing depends on browser settings and available fonts.
