# PPMS 1.0.0 · Technical guide

## Architecture
A static, local-first HTML/CSS and native ESM application. No production packages, API, telemetry, remote assets, login or deploy step. The build copies main assets and content-hashes all maintained browser sources to generate the service-worker manifest. The worker precaches same-origin files, hands control to initial clients on activation, and deletes only obsolete caches belonging to this application and scope. New builds wait for prior controlled tabs to close; storage schema and browser origin remain unchanged.

`core.js` provides validation, storage, calculations and search. `pdca.js` provides gated transitions. `ui.js`, `pdca-ui.js`, `backup-ui.js`, `report.js` and `i18n.js` handle views, exchange and three locale dictionaries. User strings enter DOM text nodes or safe property values. The loopback server sends a restrictive CSP and has no write or data API.

## Data and invariants
One JSON object at `ppms.data.v1`, with `schemaVersion: 1` and arrays `projects`, `objectives`, `tasks`, `cycles`, `activities`, `checks`, `corrections`, `risks`. Language is separate at `ppms.language.v1`. Global unique stable IDs are strings; projects link to objectives/tasks/risks/cycles, a subtask links to a same-project top-level task, a cycle links to project Plan objectives/tasks, activities link to Plan tasks and corrections link to failed checks of their own cycle. Cycle numbering is consecutive per project and only one can be active. Completed cycles have Act notes and a UTC timestamp; resolving corrections adds a timestamp without removing failed checks. Empty actual is null. Input validates exact keys, finite numerics, calendar dates, known enum values, references, record limits and an 8 MiB UTF-8 payload limit. Imports and writes validate before replacing local data. See sample tests and validation in `src/core.js`.

## Build, run and verify
Use Node **24.22.3** (`.nvmrc`) and npm **11.19.1**. From this repository:
```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run lint
npm run build
npm start                         # same origin http://127.0.0.1:8765
npm test                          # unit + browser, JUnit in test-results/
npm run coverage                  # includes all src/**/*.js and release thresholds
```
CI installs the Playwright Chromium revision with `npx --no-install playwright install --with-deps chromium`. Set `PPMS_PLAYWRIGHT_BROWSER=1` to select it; otherwise Linux tests use npm-packaged test Chromium. `PPMS_CHROMIUM_PATH` overrides the Linux fallback executable. `PPMS_REQUIRE_DOWNLOAD=1` requires actual browser file bytes equal to the UI export. Without it, environments that cancel all headless downloads can still verify the download request and exact copyable JSON. Use `PPMS_BROWSER_EVIDENCE=test-results/browser` to retain the screenshots and scan data. GitHub Actions publishes the static build, JUnit XML, coverage data and screenshots.

Coverage combines V8 from Node and browser contexts, matching browser resources to identical maintained files. The worker's install, activation and fetch handlers are also executed with a controlled local harness. `--all --src src --include 'src/**/*.js'` includes unexecuted maintained runtime files; there are no application-source exclusion patterns. Generated `dist/revision.js`, styles/HTML (not executable JS), tests, and dev tools are not part of the measured runtime source.

## Dependencies and licenses
There are no runtime JavaScript dependencies. Locked direct development dependencies: `@playwright/test` 1.65.2 (Apache-2.0), `@axe-core/playwright` 4.14.1 (MPL-2.0), `@sparticuz/chromium` 158.0.0 (package MIT; bundled browser and its notices separately licensed), `c8` 12.0.0 (ISC), `eslint` 10.16.0 (MIT). Transitive dependencies are in the lockfile; their metadata and notices remain in their distributions. No new license is declared on the owner's behalf for repository-authored code.

## Known limitations
Persistence is scoped to the browser profile and exact origin. Storage quotas and eviction are browser-controlled; use exported backups. This is a single-user, single-writer application, not a concurrent-editing system. The build was tested in Chromium, not all browsers. The portable server is localhost only; if a reverse proxy changes its path/origin/CSP, retest offline before relying on it. PDFs depend on available fonts and browser print choices. No cloud or third-party data services were used. Independent acceptance is outside executor scope.
