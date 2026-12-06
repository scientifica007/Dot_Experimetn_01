# Risk register

Initial risks: shared app scope; platform limits; offline persistence/data loss; coverage gaming; independent validation unavailable until delivery. Executor records ID, probability, impact, mitigation, status and evidence.

| ID | Probability | Impact | Mitigation | State |
|---|---|---|---|---|
| RSK-01 | 3 | 4 | Commit verified checkpoints remotely and reconcile on each scheduled wake; no guaranteed continuous execution. | Open |
| RSK-02 | 3 | 5 | Validate every write/import, handle failed storage atomically, show backup and restore confirmation. | Open |
| RSK-03 | 3 | 4 | Check exact-head CI and include all maintained runtime source in coverage. | Open |
| RSK-04 | 3 | 4 | Verify browser binary and axe acquisition independently from app, do not accept absent E2E. | Open |
