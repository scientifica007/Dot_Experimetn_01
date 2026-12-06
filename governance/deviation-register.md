# Deviation register

Record UTC, requirement/plan, deviation, severity, root cause, corrective action, retest and status. No execution deviations yet.

- DEV-01 (2026-12-06 UTC): Cloud git HTTPS push dry run lacked a credential. Scoped GitHub connector write of STATUS.json succeeded instead. No baseline change or history rewrite.
- DEV-02 (2026-12-06 UTC): System Chromium launcher lacked the executable and the Playwright CDN returned 403. Attempted browser acquisition from the npm registry via a version-locked test-only binary package.

- DEV-02 retest: Locked npm Chromium package installed and passed the probe in original and clean tool directories. M1 browser feasibility restored; full product verification still pending.
