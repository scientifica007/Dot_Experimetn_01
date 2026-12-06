# Decision log

Executor records UTC, decision ID, alternatives, choice, rationale, related requirement, evidence and whether human input was needed. No executor decisions yet.

- DEX-D001 (2026-12-06 UTC): Native static modules and semantic DOM over a bundled framework to minimize runtime/offline dependencies (R15–R20). A separate local HTTP server is for setup/testing only.
- DEX-D002 (2026-12-06 UTC): One versioned strictly validated persisted JSON payload over a multi-store design for atomic replacement and easy portable backups; bound payloads and surface quota/permission errors (R12–R13/R19).
- DEX-D003 (2026-12-06 UTC): Use the GitHub connector for scoped non-force writes; cloud git can clone/read but cannot authenticate an HTTPS push. No extra credential access requested.

- DEX-D004 (2026-12-06 UTC): Closed cycles with documented open corrections are not successful. Retain original failed checks and completedAt; correction resolution records resolvedAt and updates the derived outcome without deleting history (R07–R08).

- DEX-D005 (2026-12-06 UTC): Report c8 coverage of all maintained src/**/*.js, combining unchanged runtime sources executed in browsers with Node/worker-harness execution. Explicit strict physical byte comparison remains enabled in release CI.
