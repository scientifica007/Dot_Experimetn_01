# Frozen acceptance criteria v1.0

All gates mandatory; no averaging across failed criteria. Each AC must record PASS/FAIL/NOT_RUN, exact test commands, commit SHA, evidence path/CI run, expected/actual and date. NOT_RUN is not PASS. Executor cannot amend this baseline or reduce checks. Independent evaluator controls additional tests consistent with frozen requirements.

| ID | Gate | Evidence |
|---|---|---|
| AC-001 | R01–R21 verified 21/21 | Traceability matrix, executable tests and manual cases where needed. |
| AC-002 | 100% mandatory unit/integration/end-to-end tests pass, zero skipped/xfail | Machine-readable reports; no deletion or weakening of failing tests to obtain green status. |
| AC-003 | ≥85% statement AND line coverage of maintained executable application source; branch coverage reported | Raw coverage; exclusions explicit only generated/vendor code, not low-coverage app logic. |
| AC-004 | 0 known critical defects | Defect register; crash/data loss/security or unusable core feature critical. |
| AC-005 | 0 known major functional defects | Major: material required workflow fails or gives wrong result; minor issues disclosed. |
| AC-006 | 100% storage and backup tests | Reload/close-reopen; valid roundtrip; malformed, unsupported, duplicate-ID/orphan import rejection; cancel import; failed writes surfaced. |
| AC-007 | Offline acceptance PASS | Fresh initial load then browser network disabled; reload and complete project/cycle, dashboard, backup/restore without required external requests. |
| AC-008 | 3/3 locale acceptance | Language inventory and tested workflows, no untranslated keys in required screens. |
| AC-009 | RTL PASS | Arabic screenshots and layout/interaction/report tests. |
| AC-010 | Both specified viewports and accessibility gates PASS | Browser E2E evidence, accessibility scans, manual keyboard check. |
| AC-011 | Clean reproducibility PASS | Clean checkout, documented runtime, lockfile install, build, lint and tests; CI logs at final SHA. |
| AC-012 | Technical guide 5/5 | Architecture/schema/build-test commands/dependencies-licenses/known limitations. |
| AC-013 | User documentation 3/3 languages and all R21 topics | Review checklist. |
| AC-014 | Independent acceptance PASS | Owner-controlled reviewer reruns clean build and independently chosen functional cases. Dot must mark PENDING_EXTERNAL until owner decision. |
| AC-015 | No observed scope violation or evidence manipulation | Branch diff, logs and available activity; audit limits explicitly stated, not a claim of proving a negative. |

Internal delivery requires AC-001–013 and internal compliance review AC-015 PASS, AC-014 PENDING_EXTERNAL. Final acceptance additionally requires independent audit and owner approval. Report known test limitations. If any mandatory gate is unverified, deliver only as incomplete/blocked at deadline, never as successful.
