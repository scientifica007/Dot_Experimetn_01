# Cycle 001 · CHECK · 2026-12-06 UTC
| Test | Expected | Actual |
|---|---|---|
| `git ls-remote … refs/heads/main refs/heads/dot/development` before write | Both refs match authorized baseline | PASS: both at 10922f4cfbdf541612a919418c4a1fda04c5431d. |
| Connector update of STATUS.json on dot/development | Fast-forward only on allowed branch | PASS: c1a0b490f94f6295bc851e827f775e6417997e8e. |
| Clean tool install: `npm ci --ignore-scripts --no-audit --no-fund` | Lockfile installs pinned test tools | PASS in a fresh scratch directory with Node 24.22.3 / npm 11.19.1. |
| `npm run browser:probe` | Cached navigation works while offline; Unicode storage readable; RTL; focus; zero serious/critical axe violations on probe | PASS via packaged Chromium, in initial and fresh tool directories. |
| Full PPMS acceptance / CI | Product suite and exact-head CI | NOT_RUN; this is a feasibility probe, not PPMS. |

Evidence: rerunnable test in scripts/browser-probe.mjs and locked test tools committed with this checkpoint. Exact-head product CI not yet configured at M1.
