# Cycle 005 · CHECK
2026-12-06 UTC. Command: `npm test` with PPMS_BROWSER_EVIDENCE set. Expected all local scenarios pass; actual 5 unit + 4 browser, 0 failed/skipped (known physical cloud download limitation separately documented in M4). Build tested shell revision ca3af4e5a9fda7dcc8d82c606c1b9b2ddfc41f4f5481b2c1cf67ba05ed54bf25.

- R15: en/fr/ar labels and language persistence; all three created a project and opened reports; Arabic direction and screenshots checked. Explicit ISO date isolation followed visual bidi inspection.
- R16: 360×800 and 1366×768 checked in each locale, including critical project and report controls without page-level overflow.
- R17: after initial shell control, network disabled and application reloaded; created a project/objective/task and ran all four PDCA phases; exported JSON, imported it and reloaded without external requests. Zero page errors during this scenario.
- R18: axe 0 violations across four representative screens (portfolio EN, project FR, report AR, cycle AR); keyboard checks observed skip link, main focus, first project control, visible outline, editor heading and title field. Formal release keyboard smoke retained for M6.

Evidence: evidence/offline-accessibility.json and Arabic screenshots; production workflow test in test/offline.browser.mjs. Repository acceptance and CI not yet declared.
