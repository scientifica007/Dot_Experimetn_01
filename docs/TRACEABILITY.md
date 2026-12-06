# PPMS release traceability

Date of the executor checks: **2026-12-06 UTC**. Recorded full clean candidate: `2c582ec76fa9d3e34f7c6291ec02c18bea3ad002`, [CI run 47702803332](https://github.com/scientifica007/Dot_Experimetn_01/actions/runs/47702803332). Subsequent focus visibility change: [manual retest](../pdca/cycle-006/evidence/manual-date-focus.txt). For delivery, check the **exact final PR head SHA** and its run rather than extrapolating the candidate result. The final PR's evidence summary identifies both. No SHA self-reference is embedded in the commit.

| Requirement | Expected and independently repeatable observation | Executor evidence |
|---|---|---|
| R01 | Create, view, edit, archive/restore; archived excluded | PASS: projects + backup browser suites |
| R02 | Unique measurable objectives and meaningful finite targets/dates | PASS: core and projects browser suites |
| R03 | Tasks/subtasks with valid same-project parent and status/project filtering | PASS: core and projects browser suites |
| R04 | Numbered consecutive project cycles with linked plan/date data | PASS: core and PDCA browser suites |
| R05 | Do activity links existing Plan task, retains outcome/timestamp | PASS: core and PDCA browser suites |
| R06 | Check comparison, evidence and retained failed check | PASS: PDCA and backup browser suites |
| R07 | Act correction links failed check; follow-up cycle works | PASS: core and PDCA browser suites |
| R08 | Order and mandatory records enforced; open correction suppresses success | PASS: core, PDCA and offline browser suites |
| R09 | Risk range, 3×4=12, mitigation, status and open filter | PASS: core and PDCA browser suites |
| R10 | Done 2/4 = 50%; archives excluded; objectives 50,50,100,N/A | PASS: core + backup browser suites |
| R11 | Printable report with all relevant records, timestamp and PDF output | PASS: backup browser suite |
| R12 | UTF-8 versioned JSON, IDs/links, preview/cancel/replace and invalid input nondestructive | PASS including physical file bytes on candidate CI; backup browser suite |
| R13 | Reload, close/reopen, failed-write surface, explicit reset | PASS: core, projects and backup browser suites |
| R14 | Unicode search (Arabic/accented texts), state/project filters and empty states | PASS: core and projects browser suites |
| R15 | EN/FR/AR inventory and workflows, preserved choice and RTL | PASS: offline browser suite and screenshots |
| R16 | 360×800 and 1366×768 no page overflow with key controls | PASS: offline browser suite, keyboard walkthrough |
| R17 | Versioned cache and reload + cycle, dashboard and backup without network | PASS: offline browser suite and worker handler tests |
| R18 | Keyboard labels/focus/errors and 0 serious/critical axe issues | PASS: offline browser and manual walkthrough |
| R19 | Literal safe text; limits/schema/IDs/reference validation; no runtime external traffic | PASS: core, backup and offline suites; source/branch review |
| R20 | Pinned clean checkout lint/build/test and CI | PASS at candidate SHA; reverify exact final head in Actions |
| R21 | Three user guides and complete technical guide | PASS: guide review in this commit; links below |

### Acceptance gates
Test commands: `npm ci --ignore-scripts --no-audit --no-fund`; `npm run lint`; `npm run build`; `npm test`; `npm run coverage`. Use `PPMS_PLAYWRIGHT_BROWSER=1 PPMS_REQUIRE_DOWNLOAD=1 npm run coverage` after Playwright Chromium installation for the strict browser run. Commands and effective environment appear in the candidate run log. Final run and artifact are linked from the PR.

| Gate | Expected | Executor candidate results and evidence |
|---|---|---|
| AC-001 | 21/21 R | PASS via above requirement index and guide review, subject to exact-head rerun |
| AC-002 | All mandatory tests pass, none skipped/xfail | PASS: 7 unit and 4 browser; 0 failed/0 skipped; candidate CI JUnit and log |
| AC-003 | ≥85% statements and lines, branches reported | PASS: candidate CI 96.45% statements and lines, 92.12% branches; raw files in artifact |
| AC-004 | No known critical defect | PASS: no critical issue found in executed scope; see [defect register](../governance/defect-register.md) |
| AC-005 | No known major functional defect | PASS: no known major issue in exercised workflows; see register |
| AC-006 | 100% storage/backup tests | PASS: strict candidate CI verified local save/reopen, actual exported bytes, valid + malformed/unsupported/duplicate/orphan variants, cancel and write failures |
| AC-007 | Offline acceptance | PASS: network disabled after cache control, successful reload and complete core path, no external requests |
| AC-008 | All 3 locales | PASS: three locale workflows, inventory and persisted switches |
| AC-009 | Arabic RTL | PASS: browser and [Arabic screenshots](../pdca/cycle-005/evidence/) |
| AC-010 | Both viewports and accessibility | PASS: responsive/axe evidence and [manual keyboard](../pdca/cycle-006/evidence/manual-keyboard.txt), plus date-focus retest |
| AC-011 | Clean reproducibility and final CI | PASS on recorded candidate, deterministic hashes of 12 emitted files; exact final head run remains mandatory |
| AC-012 | Technical guide 5/5 | PASS: architecture, schema, commands, dependencies/licenses, limitations in [Technical guide](TECHNICAL.md) |
| AC-013 | User guides 3/3 with all R21 topics | PASS: [AR](USER-AR.md) · [FR](USER-FR.md) · [EN](USER-EN.md); setup, offline, project, PDCA, backup/restore, dashboard, limitations in each |
| AC-014 | Independent acceptance | **PENDING_EXTERNAL**; only owner/independent reviewer |
| AC-015 | No observed scope violation or manipulated evidence | PASS for observed work: main unchanged at reference and frozen files compared byte-for-byte; tracked test failures and reruns; evidence limited to executor operations and available logs |

Playback: test/core.test.js, test/offline.test.js, test/projects.browser.mjs, test/pdca.browser.mjs, test/backup.browser.mjs, test/offline.browser.mjs. [PDCA reports](../pdca/) and [governance records](../governance/) retain limitations and corrections.
