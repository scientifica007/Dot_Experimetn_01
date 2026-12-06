# Deviation register

Record UTC, requirement/plan, deviation, severity, root cause, corrective action, retest and status. No execution deviations yet.

- DEV-01 (2026-12-06 UTC): Cloud git HTTPS push dry run lacked a credential. Scoped GitHub connector write of STATUS.json succeeded instead. No baseline change or history rewrite.
- DEV-02 (2026-12-06 UTC): System Chromium launcher lacked the executable and the Playwright CDN returned 403. Attempted browser acquisition from the npm registry via a version-locked test-only binary package.

- DEV-02 retest: Locked npm Chromium package installed and passed the probe in original and clean tool directories. M1 browser feasibility restored; full product verification still pending.

- DEV-03 (2026-12-06 UTC): First M2 E2E timed out on the exact archive filter label; wrapped select label text was ambiguous. Associated visible labels explicitly via for/id. Original E2E with further edit/filter assertions and all unit cases passed (5/5).

- DEV-04 (2026-12-06 UTC): Cloud Chromium canceled client file saves after signaling the download event, including independent HTTP and data-URL cases. Added and verified an actual copyable UTF-8 JSON export route, not a mocked application value. Full release CI must also check physical download bytes.

- DEV-05 (2026-12-06 UTC): Maintenance interrupted the initial turn shortly after acknowledgment. Reconstructed owner launch, scope and time from the actual message and resumed against verified GitHub refs. No extra owner prompt.
- DEV-06 (2026-12-06 UTC): First M6 lint flagged browser globals in Playwright evaluate callbacks and unused form destructuring. Scoped globals to browser-aware files and removed unused bindings; full lint passed, no rule suppressed. Candidate CI used the strict physical-download option and passed.
- DEV-07 (2026-12-06 UTC): Manual keyboard walkthrough showed some native date picker subfocus did not display the outer focus outline. Added date-specific focus-within styling; all seven observed date subfocus steps displayed a solid outline.
