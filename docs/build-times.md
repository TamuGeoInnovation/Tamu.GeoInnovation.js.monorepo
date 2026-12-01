# Build times

How long things take here, so that a change meant to make something faster can be shown to have done it.

**Record when you are measuring something, before and after; not every run** (#1647). The scripts print the
elapsed time of every run. With `BUILD_TIMES_RECORD=1`, `scripts/check-in-volume.sh` and
`test/smoke/aggiemap/run-local.sh` also write one small file per run into
[`build-times/runs/`](build-times/runs): the start in US Central, the machine (`BUILD_TIMES_MACHINE`, or
`unspecified`), what ran, the exit code and totals, the elapsed time and, for a check, the clone and
`npm ci` times. Commit those with the work they measure, and read them as one table with
`bash scripts/run-times-report.sh`.

From 9 to 11 October 2026 every run was recorded, automatically (#1593, after #1415's rule that every
check, build, install and deploy records its time). That answered what it was for and then became a file
in every pull request; the 39 runs recorded are kept in that folder. This page keeps what a comparison
shows and why, the measurements taken by hand, and the history from before.

A single duration says very little. The same run measured before and after a change is what shows
whether the work paid off, so **take the "before" first** - it cannot be taken later - and take both on a
machine doing nothing else.

## How to record one

Add a row. Keep the newest at the top of its section.

- **Date** - the day it ran.
- **Machine** - office or home. They differ: the home machine has 20 CPUs and 31 GB.
- **What ran** - the command or the step, specifically enough to repeat it.
- **Approach** - what makes this run different from another of the same thing: bind mount or Docker
  volume, cold or warm, webpack or esbuild, contended or quiet.
- **Elapsed** - wall clock. Say if the machine was doing something else at the time; a contended run
  is still worth recording, but it is not comparable.

**Any clock time written here is US Central**, with the zone named - a start, a finish, or the time
of day a run was taken. Elapsed durations are just durations and need no zone. `TZ=America/Chicago`
does not work in Git Bash on these machines and silently returns UTC; CLAUDE.md gives the PowerShell
call that does convert (#1423).

Anything unusual goes in a note under the table rather than being squeezed into a cell.

## Checks and builds

| Date        | Machine                  | What ran                                                                                                                                                                                           | Approach                                                                                         |                                                                                                               Elapsed |
| ----------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------: |
| 18 Oct 2026 | home                     | `check-in-volume.sh chore/1479-vitest` (affected: lint 115 projects, test 108 of which 71 on Vitest, build 14), 7:59 PM Central                                                                    | volume, fresh clone, `npm ci` 88 s                                                               |                                                                   **6 min 44 s** (lint 111 s, test 123 s, build 67 s) |
| 10 Oct 2026 | home                     | `check-in-volume.sh refactor/1453-inject` (affected: lint 75 projects, then test and build 71 projects and 3 dependencies), 2:01 PM Central                                                        | volume, warm install, Nx cache cold for these tasks (0 of 70 hits on the run before)             |                                                                          2 min 54 s (lint 74 s, test and build 100 s) |
| 10 Oct 2026 | home                     | The same check's first run, 1:56 PM Central: fresh clone and `npm ci`, then the same tasks; failed on 8 test projects and one build                                                                | volume, cold                                                                                     |                                                                                                            3 min 57 s |
| 10 Oct 2026 | home                     | `nx run-many -t build -p ues-operations-angular,gisday-competitions-angular`, the two apps CI does not build, in the check's volume                                                                | volume, warm                                                                                     |                                                                                                                  13 s |
| 10 Oct 2026 | home                     | `nx g @angular/core:inject --path=./` over the whole workspace, 99 libraries given a temporary target so their files are seen (#1453)                                                              | volume                                                                                           |                                                                                                            3 min 39 s |
| 9 Oct 2026  | home                     | `check-in-volume.sh fix/1475-check-script-lint-and-smoke` (affected; nothing affected, no tasks), 7:25 PM Central                                                                                  | volume, fresh clone 38 s, `npm ci` 67 s                                                          |                                                                                                            1 min 56 s |
| 9 Oct 2026  | home                     | The new script on a throwaway branch touching `oidc-provider-nest`: lint ran (CI lints it), test and build excluded                                                                                | volume, warm                                                                                     |                                                                                                                  10 s |
| 9 Oct 2026  | home                     | `check-in-volume.sh feat/1587-football-lots-live-status ts-events-ngx,ts-events-angular,aggiemap-angular` (bug-fix style)                                                                          | volume                                                                                           |                                                                                                             Nx 42.7 s |
| 9 Oct 2026  | home                     | `check-in-volume.sh chore/1545-remove-cypress` (affected, 108 projects), lock without Cypress, 6:53 PM Central                                                                                     | volume, clean `npm ci` 62 s (2,245 packages)                                                     |                                                                                        **6 min 39 s** (Nx 5 min 32 s) |
| 9 Oct 2026  | home                     | The same, first lock resync, which still installed Cypress as an optional peer, 6:45 PM Central                                                                                                    | volume, fresh clone, clean `npm ci` 93 s (2,307 packages)                                        |                                                                                                            7 min 15 s |
| 8 Oct 2026  | home                     | `check-in-volume.sh chore/1236-remove-ring-day-app` (affected, 110 projects, 230 tasks), 3:57 to 4:03 PM Central                                                                                   | volume, cold clone and `npm ci` (59 s)                                                           |                                                                                                 6 min (Nx 4 min 28 s) |
| 8 Oct 2026  | home                     | `check-in-volume.sh fix/1577-basemap-max-zoom` (5 projects)                                                                                                                                        | volume, cold clone                                                                               |                                                                                                                passed |
| 8 Oct 2026  | home                     | `check-in-volume.sh fix/1576-dining-aggieprint-icons` (3 projects)                                                                                                                                 | volume, cold clone                                                                               |                                                                                                                passed |
| 8 Oct 2026  | Kaleb's laptop           | `check-in-volume.sh feat/tailgating-readable-links` (affected: ts-events-ngx, aggiemap-ngx-discover, aggiemap-ngx-core, aggiemap-angular, ts-events-angular, ts-events-angular-e2e), 14:20 Central | volume, warm, 6 projects                                                                         |                                                                                                        **1 min 13 s** |
| 8 Oct 2026  | home                     | `check-in-volume.sh refactor/1568-prune-ng-modules` (affected, 67 projects, 140 tasks), rebased on `development` after #1572                                                                       | volume, cold cache                                                                               |                                                                                                        **2 min 55 s** |
| 8 Oct 2026  | home                     | NgModule prune (`--mode=prune-ng-modules`) over the whole workspace, one run                                                                                                                       | volume                                                                                           |                                                                                                                ~6 min |
| 8 Oct 2026  | home                     | NgModule prune run library by library, 16 paths (abandoned: it missed importers outside each path)                                                                                                 | volume                                                                                           |                                                                                                                27 min |
| 8 Oct 2026  | home                     | `check-in-volume.sh refactor/standalone-bootstrap-rest` (#1567, affected, 54 projects, 114 tasks)                                                                                                  | volume, cold cache                                                                               |                                                                                                             2 min 8 s |
| 8 Oct 2026  | home                     | `check-in-volume.sh refactor/1563-standalone-bootstrap` (affected, 45 projects)                                                                                                                    | volume, cold cache                                                                               |                                                                                                            2 min 22 s |
| 8 Oct 2026  | home                     | `check-in-volume.sh refactor/1564-standalone-remaining` (affected, 48 projects)                                                                                                                    | volume                                                                                           |                                                                                                            1 min 56 s |
| 8 Oct 2026  | home                     | Standalone bootstrap migration (`--mode=standalone-bootstrap`), per app                                                                                                                            | volume                                                                                           |                                                                                                      ~1 min 40 s each |
| 7 Oct 2026  | Kaleb's laptop           | `check-in-volume.sh fix/tailgating-simpson-tents ts-events-ngx,aggiemap-angular` (lint, test, build), 12:45 Central                                                                                | volume, cold clone and `npm ci` (27 s of it), 2 projects                                         |                                                                                                              **55 s** |
| 6 Oct 2026  | office                   | `check-in-volume.sh feat/1508-service-symbology` (affected), deleting 90 hard-coded renderers across 42 files, 17:12 Central                                                                       | volume, cold clone and `npm ci`                                                                  | 6 min, **failed**: a scripted edit dropped three `commonLayerProps` imports still in use (8 suites, `ReferenceError`) |
| 6 Oct 2026  | office                   | The same check after the import fix, plus 71 titles removed, 17:35 Central                                                                                                                         | volume, warm                                                                                     |          5 min, **failed**: `LayerSource.title` was required, so TS2322 in `aggiemap-angular` and `ts-events-angular` |
| 6 Oct 2026  | office                   | `check-in-volume.sh feat/1508-service-symbology aggiemap-angular,ts-events-angular,common-types`, confirming the optional-title fix before repeating the full run, 17:41 Central                   | volume, warm, 3 projects                                                                         |                                                                                                             **1 min** |
| 6 Oct 2026  | office                   | The full affected check, passing: 47 projects, 99 tasks, 17:44 Central                                                                                                                             | volume, warm                                                                                     |                                                                                                             **5 min** |
| 6 Oct 2026  | office                   | The same check again after merging the day's four merged PRs into the branch, 17:52 Central                                                                                                        | volume, warm                                                                                     |                                                                                **4 min** (nx run duration 4 min 15 s) |
| 6 Oct 2026  | office                   | `scripts/check-in-volume.sh` for #1514: `lint,test,build` on `common-nest-environment,gisday-nest` (plus `gisday-common:build` as a dependency), 16:00 to 16:03 Central                            | whole clone in volume `tamu-js-1514`, first run on that volume                                   |                                                                                                        **2 min 57 s** |
| 6 Oct 2026  | office                   | `nx build gisday-nest`, to run the API with plain `node` beside the front end's `nx serve` (#1511)                                                                                                 | bind-mounted source, volume `node_modules`                                                       |                                                                                                              **36 s** |
| 6 Oct 2026  | office                   | GIS Day production database: `COPY_ONLY` backup (9.4 GB in use) on the server, `RESTORE VERIFYONLY`, copy here over the prod VPN, SHA-256 of both ends; 16:13 to 16:42 Central (#1511)             | backup 65 s, verify 72 s, copy 12 min, hash 14 min                                               |                                                                                                          **28.5 min** |
| 6 Oct 2026  | office                   | `RESTORE DATABASE` of that 9.23 GB backup into the local SQL Server 2022 container `gisday-db` (#1511)                                                                                             | backup file on a bind mount                                                                      |                                                                                                              **92 s** |
| 6 Oct 2026  | office                   | Full smoke suite against dev, the 6 October release (`0c8b12df`, `main-QFOMWXNR.js`, `dev-2026-10-06-3`), 6 workers, 11:51:12 to 12:20:47 Central                                                  | 421 passed, 1 failed, 14 skipped of 436                                                          |                                                                                                       **29 min 24 s** |
| 6 Oct 2026  | office                   | The same suite's one failure re-run alone, machine quiet: `/map loads and serves its layers`                                                                                                       | passed in 43.8 s; it had timed out at 120 s under the full run's load                            |                                                                                                        **1 min 42 s** |
| 6 Oct 2026  | office                   | `check-in-volume.sh fix/1497-portal-symbology` (affected), a shared-library change: 87 tasks, 41 projects, 0/87 cache hits                                                                         | all passing                                                                                      |                                                                                                         **3 min 5 s** |
| 6 Oct 2026  | office                   | `check-in-volume.sh batch/2026-10-06-verify` (affected), the 8-change batch: 29 tasks, lint+test+build, 14 projects, 0/29 cache hits, 09:39 Central                                                | volume, warm clone, cold Nx cache                                                                |                                                                                                        **1 min 25 s** |
| 6 Oct 2026  | office                   | The same check, second of three runs, 09:05 Central (one spec failing: a test fixture, not the app)                                                                                                | volume, warm clone                                                                               |                                                                                                            1 min 25 s |
| 6 Oct 2026  | office                   | `npm ci` into the dev server's `tamu-js-dev-nm` volume, 2,318 packages, after it was found two upgrades stale (Angular 19.2.9 against the checkout's 22.1.8)                                       | bind-mounted source, volume `node_modules`                                                       |                                                                                                        **1 min 28 s** |
| 6 Oct 2026  | office                   | `nx build aggiemap-angular`, to serve a built app for before/after captures because `nx serve` cannot boot it (#1485)                                                                              | bind-mounted source, volume `node_modules`                                                       |                                                                                    **30 s**, and 33 s on a second run |
| 6 Oct 2026  | home                     | `check-in-volume.sh chore/1469-angular-22 all`, Angular 22 after its fixes (246 tasks, 0 failed)                                                                                                   | volume, warm cache                                                                               |                                                                                                        **3 min 38 s** |
| 6 Oct 2026  | home                     | `check-in-volume.sh chore/1469-angular-22 all`, run 3 (18 lint failed: rules still on in 15 projects)                                                                                              | volume                                                                                           |                                                                                                            3 min 36 s |
| 6 Oct 2026  | home                     | `check-in-volume.sh chore/1469-angular-22 all`, first run to reach the tasks (77 failed: 74 lint, 3 build; 0 test)                                                                                 | volume, Nx cache cold                                                                            |                                                                                                         **3 min 1 s** |
| 6 Oct 2026  | home                     | `nx migrate --run-migrations`, Angular 22 (47 migrations, 1,037 files)                                                                                                                             | volume, machine otherwise idle                                                                   |                                                                                                       **28 min 50 s** |
| 6 Oct 2026  | home                     | `nx migrate 23.2.1`                                                                                                                                                                                | volume                                                                                           |                                                                                                                  46 s |
| 5 Oct 2026  | home                     | `check-in-volume.sh chore/1456-angular-21 all`, Angular 21 after its fixes (246 tasks, 0 failed)                                                                                                   | volume, warm cache                                                                               |                                                                                                         **3 min 5 s** |
| 5 Oct 2026  | home                     | `check-in-volume.sh chore/1456-angular-21 all`, run 4 (3 failed: lightgallery under Jest 30)                                                                                                       | volume                                                                                           |                                                                                                            4 min 11 s |
| 5 Oct 2026  | home                     | `check-in-volume.sh chore/1456-angular-21 all`, run 2 (24 failed: a fix script's own mistake)                                                                                                      | volume                                                                                           |                                                                                                             5 min 1 s |
| 5 Oct 2026  | home                     | `check-in-volume.sh chore/1456-angular-21 all`, Angular 21 after its migrations (246 tasks; 41 failed)                                                                                             | volume, Nx cache cold; a full dev smoke run going                                                |                                                                                                         **7 min 7 s** |
| 5 Oct 2026  | home                     | `nx migrate --run-migrations`, Angular 21 (25 migrations, 447 files)                                                                                                                               | volume; a full dev smoke run sharing the machine                                                 |                                                                                                       **39 min 45 s** |
| 5 Oct 2026  | home                     | `nx migrate 22.7.12`                                                                                                                                                                               | volume                                                                                           |                                                                                                                  40 s |
| 5 Oct 2026  | home                     | Smoke `--grep "development-only"` on production after the #1460 fix (6 passed)                                                                                                                     | Playwright container, `node_modules` in a volume; alongside the dev run below                    |                                                                                                        **1 min 37 s** |
| 5 Oct 2026  | home                     | Smoke `--grep "development-only"` on dev after the #1460 fix (6 passed)                                                                                                                            | Playwright container, `node_modules` in a volume; alongside the production run above             |                                                                                                        **1 min 29 s** |
| 5 Oct 2026  | home                     | Smoke `--grep "development-only"` on dev before the #1460 fix (3 passed, 2 failed on the Tailgating zones, each retried twice)                                                                     | Playwright container, `node_modules` in a volume; a full dev smoke run going                     |                                                                                                         **6 min 6 s** |
| 5 Oct 2026  | home                     | `check-in-volume.sh chore/1447-angular-20 all` after the fixes (246 tasks, 0 failed; 70 from cache)                                                                                                | volume, warm                                                                                     |                                                                                                         **4 min 9 s** |
| 5 Oct 2026  | home                     | `check-in-volume.sh chore/1447-angular-20 all`, Angular 20 after its migrations (246 tasks; 71 failed)                                                                                             | volume, Nx cache cold; a GitHub smoke run going                                                  |                                                                                                        **6 min 22 s** |
| 5 Oct 2026  | home                     | `nx migrate --run-migrations`, Angular 20 (28 migrations, 371 files)                                                                                                                               | volume                                                                                           |                                                                                                        **8 min 55 s** |
| 5 Oct 2026  | home                     | `nx migrate 21.6.11`                                                                                                                                                                               | volume                                                                                           |                                                                                                                  39 s |
| 5 Oct 2026  | home                     | `check-in-volume.sh chore/1448-prettier-3 affected` (lint, test, build; 118 projects, 246 tasks, 0 failed)                                                                                         | volume, Nx cache cold; `npm ci` (60 s) included; a GitHub smoke run going, nothing heavy locally |                                                                                                        **6 min 24 s** |
| 5 Oct 2026  | home                     | Prettier 3.9.9 `--list-different` over the whole repository (400 files would change)                                                                                                               | volume                                                                                           |                                                                                                               23-27 s |
| 5 Oct 2026  | home                     | Prettier 2.8.8 `--list-different` over the whole repository (241 files would change)                                                                                                               | volume                                                                                           |                                                                                                                  26 s |
| 5 Oct 2026  | home                     | Prettier 3.9.9 `--write` on the 160 files only it changes                                                                                                                                          | volume                                                                                           |                                                                                                                   3 s |
| 5 Oct 2026  | office (GEOG-CSA305C-02) | `check-in-volume.sh feat/tailgating-map` (affected: lint, test, build, 17 projects, 3 apps)                                                                                                        | volume, cold: clone and `npm ci` (28 s) included                                                 |                                                                                                            1 min 54 s |
| 5 Oct 2026  | office                   | `check-in-volume.sh … aggiemap-ngx-common` (lint, test)                                                                                                                                            | volume, warm, after a one-line change                                                            |                                                                                                              **12 s** |
| 5 Oct 2026  | office                   | `check-in-volume.sh … aggiemap-ngx-common` (lint, test)                                                                                                                                            | volume, cold: clone and `npm ci` included                                                        |                                                                                                            2 min 23 s |
| 5 Oct 2026  | office                   | `check-in-volume.sh … aggiemap-angular` (lint, test, build)                                                                                                                                        | volume, warm                                                                                     |                                                                                                            2 min 06 s |
| 5 Oct 2026  | office                   | `aggiemap-angular` production build alone, inside the run above                                                                                                                                    | esbuild `application` builder                                                                    |                                                                                                                11.7 s |
| 5 Oct 2026  | office                   | `check-in-volume.sh … affected` on a docs-only branch                                                                                                                                              | volume, cold; 0 projects affected                                                                |                                                                                                            2 min 02 s |
| 2 Oct 2026  | office                   | `nx affected -t lint,test,build`, 4 projects                                                                                                                                                       | bind-mounted Windows checkout                                                                    |                                                                                                           12 min 08 s |

The 12-second row is the one that changed how the work feels: a real edit-to-verdict cycle on a
library, against a 12-minute affected run three days earlier. The two are not the same scope - 1
project against 4 - so the controlled comparison is the `npm ci` pair below, not these.

The docs-only row is worth keeping as a reminder that **exit 0 with "No tasks were run" is not a
pass**. That run was correct, because a branch touching only `docs/*.md` affects no projects, but the
same output appears when the graph fails to compute. Read the log, not the exit code.

### Unit tests: Vitest 4 against Vitest 5 (#1973)

The test targets of every project on Vitest (the 69 with a `vitest.config.mts`), each run as
`nx run-many -t test -p <the 69> --skip-nx-cache --parallel=8 --coverage=false`. Vitest 4 is
`development` at `b78942631` (Vitest 4.1.12, Nx 23.3.0); Vitest 5 is `chore/1973-vitest-5` (Vitest
5.0.5, `@analogjs/*` 2.9.1). Both ran with the source in one Docker volume and `node_modules` in
another, from a clean `npm ci`.

| Date        | Machine | What ran                                                                                | Approach                                                                                 |                              Elapsed |
| ----------- | ------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -----------------------------------: |
| 21 Oct 2026 | home    | Vitest 5, second run, 12:27 AM Central (922 tests; 1 failed, the known flake #1898)     | volume, warm; idle GIS Day containers and another agent's Playwright container beside it |                                 88 s |
| 21 Oct 2026 | home    | Vitest 5, first run, 12:26 AM Central (922 tests, 0 failed)                             | volume, warm; the same                                                                   |                             **99 s** |
| 21 Oct 2026 | home    | Vitest 4, second run, 12:20 AM Central (922 tests, 0 failed)                            | volume, warm; idle GIS Day containers                                                    |                            **102 s** |
| 21 Oct 2026 | home    | Vitest 4, first run, 12:18 AM Central (922 tests, 0 failed)                             | volume, warm; the same                                                                   |                             **83 s** |
| 20 Oct 2026 | home    | Vitest 4, the same command, 11:53 PM Central, with the source bind-mounted from Windows | bind mount, `node_modules` in a volume; another agent's build beside it                  | 837 s; 2 projects failed on timeouts |

Vitest 5 took 94 s on average against Vitest 4's 93 s: no measurable difference, and the upgrade was
not made for speed. Every one of the 69 projects ran the same number of tests on both (922 in all).
The one failure is `ui-kits-ngx-forms`'s date-time picker teardown under load, already open as #1898
and seen on Vitest 4 on 19 October; it passed ten runs in a row on its own.

The bind-mounted row is why the others are in a volume. The two specs that read the workspace's files,
`maps-feature-basemap`'s basemap definitions and `aggiemap-angular`'s notification events, took over
a minute across the Windows-to-Linux boundary and hit Vitest's 5 s test and 10 s hook timeouts; in a
volume they take 0.3 s and 2.6 s.

### Unit tests: Jest against Vitest (#1479)

The test targets of AggieMap's 71 projects (`aggiemap-angular`, `ues-operations-angular` and every
project under `libs/aggiemap`, `libs/maps`, `libs/ui-kits`, `libs/common`, `libs/ts/events` and
`libs/ues`), each run as `nx run-many -t test -p <the 71> --skip-nx-cache --parallel=8
--coverage=false`. `--skip-nx-cache` is for the measurement only: every task runs. Jest is the branch's
base, `7ddbee7d1`; Vitest is `chore/1479-vitest`. Each ran in its own Docker volume with a warm
install, the two alternating so both met the same load.

| Date        | Machine | What ran                                                  | Approach                                                      |   Elapsed |
| ----------- | ------- | --------------------------------------------------------- | ------------------------------------------------------------- | --------: |
| 18 Oct 2026 | home    | Vitest, second run, 7:57 PM Central (867 tests, 0 failed) | volume, warm; an idle nginx and two node containers beside it |  **76 s** |
| 18 Oct 2026 | home    | Jest, second run, 7:56 PM Central (869 tests, 0 failed)   | volume, warm; one other build running                         |  **93 s** |
| 18 Oct 2026 | home    | Vitest, first run, 7:54 PM Central                        | volume, warm; a bundle build running beside it                |  **90 s** |
| 18 Oct 2026 | home    | Jest, first run, 7:52 PM Central                          | volume, warm; idle containers only                            | **100 s** |
| 18 Oct 2026 | home    | Vitest, the same 71 projects, 7:24 PM Central             | volume, warm; eight agents sharing the machine                |     166 s |
| 18 Oct 2026 | home    | Jest, the same 71 projects, 6:14 PM Central               | volume, warm; eight agents sharing the machine                |     294 s |

Vitest took 83 s on average against Jest's 97 s: about 15 % less for the same tests. The two loaded
runs at the bottom are not a comparison, since they ran an hour apart under different load, but they
show the gap does not close under contention. By Vitest's own breakdown, most of a project's time is
compiling, importing and setting up jsdom rather than testing: `ts-events-ngx`, the longest, spent 4 s
of its 33 s in its 161 tests on the loaded run.

Vitest counts two tests fewer. Jest ran `ui-kits-ngx-layout-code`'s two inside `ui-kits-ngx-layout` as
well, since that project's directory contains it; Vitest runs them once, in their own project.

### Unit tests: the GIS Day site, Jest against Vitest (#1977)

`gisday-angular`'s 16 tests, measured as below: Jest is `development` at `9d8bf3299`, Vitest is
`chore/1977-gisday-vitest-app` at `872d8f666`, alternating three times on the lab machine with nothing else
running, 24 November 2026, finished at 10:43 PM Central.

| Project          | Tests, Jest and Vitest |  Jest, cold |         Jest, warm |             Vitest |
| ---------------- | ---------------------: | ----------: | -----------------: | -----------------: |
| `gisday-angular` |                     16 | 3.3 s (1.6) | 1.9 to 2.0 s (0.9) | 3.5 to 3.6 s (0.5) |

As on the four libraries below: a small Angular project, where Vitest's runner is faster and its start-up costs
more than it saves.

### Unit tests: the events app, dev-tools and geoprocessing, Jest against Vitest (#1479)

Jest is `development` at `66fc4dc2c`; Vitest is `chore/1479-vitest-the-rest` at `e0ac06572`. Each project's test target was run on its own,
`nx run <project>:test --skip-nx-cache`, each run in a new container, so Jest's transform cache was cold as in CI and the
pre-push check, inside the check's Docker volume (`tamu-js-1479`: the clone and `node_modules`, no bind mount). The two states
alternated three times, on the laptop with nothing else running, 25 November 2026, about 1:10 to 1:17 AM Central. The seconds are the
whole container run, Nx and its start-up included; the runner's own figure (Jest's `Time`, Vitest's `Duration`) is in brackets.

| Project                         | Tests, Jest and Vitest |                        Jest |                      Vitest |
| ------------------------------- | ---------------------: | --------------------------: | --------------------------: |
| `ts-events-angular`             |                      0 |                3.7 to 3.8 s |                3.9 to 4.1 s |
| `dev-tools-application-testing` |                      7 | 6.1 to 6.7 s (2.59 to 2.69) | 5.8 to 6.1 s (0.87 to 1.02) |
| `dev-tools-responsive`          |                      5 | 4.9 to 5.3 s (1.46 to 1.61) | 5.6 to 5.9 s (0.68 to 0.75) |
| `geoprocessing-core`            |                      2 | 4.9 to 5.1 s (1.42 to 1.58) | 4.1 to 4.4 s (0.18 to 0.20) |
| `geoprocessing-v5`              |                      0 |                3.6 to 3.7 s |                3.9 to 4.2 s |

The runner is two to eight times faster on the three projects with specs. Overall, the two Node projects come out ahead with Vitest (`geoprocessing-core` by about 0.8 s, with no Angular plugin to start), `dev-tools-application-testing` roughly even, and `dev-tools-responsive` and the projects with no specs about 0.3 to 0.6 s behind.

### Unit tests: four GIS Day libraries, Jest against Vitest (#1977)

The `ngx/common` and `ngx/data-access` libraries of the GIS Day platform and competitions. Jest is
`development` at `3bd997a7f`; Vitest is `chore/1977-gisday-vitest-ngx` at `b6c7b87da`. Each project's
test target was run on its own, `nx run <project>:test --skip-nx-cache`, one after another in the check's
Docker volume, on the lab machine with nothing else running, 24 November 2026 from about 9:30 PM
Central. The two states alternated three times. The seconds are the whole Nx task; the runner's own
figure (Jest's `Time`, Vitest's `Duration`) is in brackets.

| Project                               | Tests, Jest and Vitest |  Jest, cold |                Jest, warm |                    Vitest |
| ------------------------------------- | ---------------------: | ----------: | ------------------------: | ------------------------: |
| `gisday-competitions-ngx-data-access` |                      1 | 2.8 s (1.1) |               1.6 s (0.7) |       3.8 to 3.9 s (0.45) |
| `gisday-platform-ngx-data-access`     |                     52 | 3.3 s (2.4) | 2.3 to 2.5 s (1.4 to 1.5) |       4.2 to 4.3 s (0.63) |
| `gisday-competitions-ngx-common`      |                     35 | 3.5 s (2.5) | 2.2 to 2.5 s (1.3 to 1.6) |        5.0 to 5.2 s (0.8) |
| `gisday-platform-ngx-common`          |                    337 | 8.7 s (7.8) |        5.2 s (4.2 to 4.3) | 7.6 to 7.7 s (2.1 to 2.2) |
| **All four**                          |                    425 |  **18.3 s** |        **11.5 to 11.6 s** |        **20.8 to 21.0 s** |

"Cold" is Jest's first run in a new container, with its transform cache empty, which is what CI and
`scripts/check-in-volume.sh` meet: every run is a new container. "Warm" is Jest's second and third
runs in the same container. Vitest's times did not change between runs.

**Vitest runs the tests three to four times faster, and the four tasks still take longer.** Each Vitest
task spends 3 to 5 s before its first test: starting Vite and Analog's Angular plugin, which reads the
project's `tsconfig.spec.json`. Jest's start-up is about a second. On the one library with hundreds of
tests, the faster runner pays for its start-up and comes out a second ahead of cold Jest; on the three
small ones it does not.

The check itself agrees. `scripts/check-in-volume.sh` on those four, `CHECK_PARALLEL=1`, spent 33.4 s on
`lint,test` with Jest and 32.0 s with Vitest. Its two run files, `2026-11-24T212101-check-lab.csv`
(117 s) and `2026-11-24T212911-check-lab.csv` (60 s), differ by the first run's clone and `npm ci`, not by
the runner.

### Unit tests: the geoservices projects, Jest against Vitest (#1479)

Jest is `development` at `66fc4dc2c`; Vitest is `chore/1479-vitest-geoservices` at `8fa36b9db`. Each project's test target was run on its own,
`nx run <project>:test --skip-nx-cache`, each run in a new container, so Jest's transform cache was cold as in CI and the
pre-push check, inside the check's Docker volume (`tamu-js-1479`: the clone and `node_modules`, no bind mount). The two states
alternated three times, on the laptop with nothing else running, 25 November 2026, about 1:10 to 1:17 AM Central. The seconds are the
whole container run, Nx and its start-up included; the runner's own figure (Jest's `Time`, Vitest's `Duration`) is in brackets.

| Project                   | Tests, Jest and Vitest |                        Jest |                      Vitest |
| ------------------------- | ---------------------: | --------------------------: | --------------------------: |
| `geoservices-angular`     |                      0 |                3.5 to 3.7 s |                3.9 to 4.1 s |
| `geoservices-ngx`         |                      4 | 6.3 to 8.1 s (2.68 to 3.04) | 7.7 to 8.9 s (0.93 to 0.95) |
| `geoservices-data-access` |                      1 | 5.4 to 6.3 s (1.89 to 2.35) | 5.6 to 6.0 s (0.74 to 0.79) |

As with the GIS Day libraries above, Vitest runs the tests two to three times faster, and a project with a handful of tests gains nothing overall: its start-up (Vite and Analog's Angular plugin) is about the size of what it saves. A project with no specs costs about 0.3 s more. `ui-kits-ngx-forms` gained 2 tests in this change (the slide toggle's, for the error Jest left unreported; see the pull request), not measured here.

### A GIS Day-wide check at each `--parallel` (#3000)

What a check needs when a change touches the whole of GIS Day. `laptop`, 24 November 2026, from about 8:27 PM to
11:05 PM Central, with nothing else running in Docker (23.5 GiB and 14 CPUs given to it). Each run was
`CHECK_PARALLEL=<n> scripts/check-in-volume.sh scratch/3000-measure affected` at the default `CHECK_MEMORY=16g`. The
scratch branch adds a comment to `libs/gisday/common/src/index.ts`, so `affected` is all eleven GIS Day projects:
lint, test and build, 26 tasks. The volume's `.nx/cache`, `.nx/workspace-data` and `dist` were deleted before each run,
and no log shows a task read from a cache. The memory is `docker stats` of the check's container, sampled every 2 s.

| `--parallel` | Result                                                                                                                                                                                  |     Elapsed | Peak memory |
| -----------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------: | ----------: |
|  8 (default) | **Did not finish.** 6 of 26 tasks done; stopped by hand after 115 min. No task was killed: memory sat at the 16 GiB limit and CPU near 1500 % for the last hour with nothing completing |   > 115 min |    16.0 GiB |
|            4 | **Exit 1**, 6 memory kills. The script now says so (#3000)                                                                                                                              | 30 min 20 s |    16.0 GiB |
|            2 | Exit 0                                                                                                                                                                                  |  6 min 20 s |    16.0 GiB |
|            1 | Exit 0                                                                                                                                                                                  |  6 min 43 s |    12.8 GiB |

What it shows:

- **At the defaults this set never finishes.** Parallel 8 does not fail either, so the memory advice the script now
  prints cannot fire: it is stuck near the limit, not killed. A GIS Day-wide check that has run past 15 minutes is in
  this state.
- **Parallel 1 costs 23 s against parallel 2** and is the only run with headroom (12.8 of 16 GiB); 2 passed while
  sitting at the limit. Use `CHECK_PARALLEL=1` for a GIS Day-wide check.
- **The default stays 8.** The wide AggieMap checks measured at 8 peaked at 10.4 GB and run in about 6 minutes (the
  table above), where parallelism does pay. What is heavy here is the GIS Day set: two Angular apps and two Nest apps
  building at once.

### Two checks sharing one machine, at each setting (#3913)

`CLAUDE.md` tells a second check on a busy machine to run at `CHECK_MEMORY=8g CHECK_PARALLEL=4` (#3363).
**Nobody had watched that setting finish anything**, and on 25 November 2026 it failed a build on a branch that
was green on CI minutes earlier and green here at the defaults (#3622) - so the number was one that sounded
proportionate rather than one somebody had measured.

`work`, 30 November 2026, 6:29 to 7:17 PM Central, nothing else on the machine (Docker allows 31.25 GiB and 16
CPUs). Each row is **two checks at once**: the one being measured at the setting named, and a companion at
`8g`/`4`, started two minutes earlier so it was into its tasks before the other began. Both branches add a
comment to `libs/common/types/src/index.ts`, so each one's `affected` is lint and test for **34 projects** and
build for **5 projects and 4 tasks they depend on** - `aggiemap-angular`, `gisday-angular`,
`ues-operations-angular`, `ts-events-angular` and `geoservices-angular`, in `--configuration=production`.

**Each check ran with a cold Nx cache in every row**, which its own log proves: `Cache: 0/67 hit (0%)` for the
lint and test run and `0/9 hit (0%)` for the build. The measured check's volume was deleted before each row.
Elapsed is the wrapper's, so it includes the sweep and the clone into the volume.

| The measured check | The companion | Result     |     Elapsed | Companion  |
| ------------------ | ------------- | ---------- | ----------: | ---------- |
| `8g` / `2`         | `8g` / `4`    | **Exit 0** | 13 min 37 s | **Exit 0** |
| `12g` / `4`        | `8g` / `4`    | **Exit 0** | 14 min 38 s | **Exit 0** |
| `12g` / `3`        | `8g` / `4`    | **Exit 0** | 13 min 21 s | **Exit 0** |

What it shows:

- **`8g`/`4` finishes an ordinary affected set beside another check.** It is the companion in all three rows and
  it passed all three times. In the one row where its own log survived it did the whole set in **9 min 6 s** of
  check time, against 12 min 2 s for the `12g`/`3` check it was running beside. The prescribed setting is now a
  measured one, and **it stands**.
- **More memory bought nothing measurable.** `12g`/`4` was the slowest row of the three and `8g`/`2` was not the
  fastest. A 77-second spread across three runs of the same set is run-to-run noise, not a setting effect: what
  decides whether two checks fit is the total against Docker's 31.25 GiB, not how the slack is divided.
- **So #3622's build failure was not this setting.** Nothing here was killed for memory, at any of the three, with
  16 GiB of other checks running alongside. Whatever failed that build, `8g`/`4` finishing the set is no longer a
  guess about it.
- **The 16 GiB defaults are still a single-run setting.** Two runs at the defaults ask 32 GiB of a 31.25 GiB
  Docker and the second is killed, which reads as a test failure rather than a resource problem (#3363). That is
  unchanged; this measures only what to do instead.

**Not measured: peak memory.** `docker stats` was not sampled during these runs, so there is no figure for how
much of each limit was actually used - the GIS Day table above has one and this does not. #3913 asked for it "if
it can be had cheaply"; it costs another pair of runs on an idle machine, and the question the issue was opened
for is answered without it.

### Unit tests: the GIS Day API, Jest against Vitest (#1977)

The two `data-api` libraries and `gisday-nest`, measured the same way: Jest is `development` at `9d8bf3299`,
Vitest is `chore/1977-gisday-vitest-data-api` at `1164fe341`, each task alone and uncached, alternating three
times, on the lab machine with nothing else running, 24 November 2026, finished by 10:50 PM Central.

| Project                        | Tests, Jest and Vitest |    Jest, cold |                    Jest, warm |                    Vitest |
| ------------------------------ | ---------------------: | ------------: | ----------------------------: | ------------------------: |
| `gisday-competitions-data-api` |                    189 | 16.1 s (13.8) | 13.3 to 13.5 s (11.8 to 12.1) |               2.6 s (1.4) |
| `gisday-platform-data-api`     |                  1,238 | 30.0 s (28.5) | 25.0 to 26.3 s (23.4 to 24.7) | 4.7 to 4.9 s (3.5 to 3.6) |
| `gisday-nest`                  |                      3 |   2.7 s (1.5) |     2.0 to 2.2 s (0.8 to 1.1) |        1.3 to 1.4 s (0.2) |
| **All three**                  |                  1,430 |    **48.8 s** |            **40.5 to 41.8 s** |          **8.7 to 8.8 s** |

**Here Vitest is five to six times faster**, warm Jest included. These are TypeScript without Angular, so
Vitest pays no Angular start-up, while `ts-jest` type-checked every spec and the code it imports: the cost
#1479 set out to remove. The check agrees: `lint,test` on the three took 58.7 s on Jest
(`2026-11-24T222148-check-lab.csv`) and 15.5 s on Vitest.

### Unit tests: the mailroom projects, Jest against Vitest (#1479)

Jest is `development` at `66fc4dc2c`; Vitest is `chore/1479-vitest-mailroom` at `9a8e5756e`. Each project's test target was run on its own,
`nx run <project>:test --skip-nx-cache`, each run in a new container, so Jest's transform cache was cold as in CI and the
pre-push check, inside the check's Docker volume (`tamu-js-1479`: the clone and `node_modules`, no bind mount). The two states
alternated three times, on the laptop with nothing else running, 25 November 2026, about 1:10 to 1:17 AM Central. The seconds are the
whole container run, Nx and its start-up included; the runner's own figure (Jest's `Time`, Vitest's `Duration`) is in brackets.

| Project                | Tests, Jest and Vitest |         Jest |       Vitest |
| ---------------------- | ---------------------: | -----------: | -----------: |
| `mailroom-angular`     |                      0 | 3.5 to 3.6 s | 3.9 to 4.2 s |
| `mailroom-ngx`         |                      0 | 3.5 to 4.0 s | 3.8 to 4.0 s |
| `mailroom-data-access` |                      0 | 3.5 to 3.7 s | 3.9 to 4.0 s |
| `mailroom-common`      |                      0 | 3.5 to 4.0 s | 3.7 to 3.9 s |

None of the four has a spec, so this measures only the runner's start-up: Vitest's, finding no test files, is about 0.3 s slower than Jest's.

## Installs

| Date        | Machine | What ran                                                                           | Approach                                     |         Elapsed |
| ----------- | ------- | ---------------------------------------------------------------------------------- | -------------------------------------------- | --------------: |
| 25 Oct 2026 | lab     | `npm ci` after removing 12 unused or redundant packages (#2122): **1804 packages** | check script, new volume                     |            33 s |
| 25 Oct 2026 | lab     | `npm ci`, `development` at `c20ec0779`, before (#2122): **1836 packages**          | check script, new volume                     |            30 s |
| 6 Oct 2026  | home    | `npm ci` after the Angular 22 migrations (lock unchanged)                          | clean, from only `package.json` and the lock |            51 s |
| 6 Oct 2026  | home    | `npm ci`, Angular 22 install proof                                                 | clean, from only `package.json` and the lock |            48 s |
| 6 Oct 2026  | home    | `npm install`, Angular 22's new versions                                           | into the `tamu-js-ng22` Docker volume        |        **53 s** |
| 6 Oct 2026  | home    | `npm ci`, Angular 21 baseline before the Angular 22 migrate                        | volume                                       |       1 min 4 s |
| 5 Oct 2026  | home    | `npm ci` into the new `tamu-js-1456` volume, Angular 21                            | check script, clean volume                   |      1 min 42 s |
| 5 Oct 2026  | home    | `npm ci` after the Angular 21 migrations (lock unchanged)                          | clean, from only `package.json` and the lock |      1 min 35 s |
| 5 Oct 2026  | home    | `npm ci`, Angular 21 install proof                                                 | clean, from only `package.json` and the lock |            47 s |
| 5 Oct 2026  | home    | `npm install`, Angular 21's new versions                                           | into the `tamu-js-ng21` Docker volume        |        **60 s** |
| 5 Oct 2026  | home    | `npm ci`, Angular 20 baseline before the Angular 21 migrate                        | volume                                       |            54 s |
| 5 Oct 2026  | home    | `npm ci` from the resynced lock after the Angular 20 migrations                    | clean, from only `package.json` and the lock |            68 s |
| 5 Oct 2026  | home    | `npm ci`, Angular 20 install proof                                                 | clean, from only `package.json` and the lock |            55 s |
| 5 Oct 2026  | home    | `npm install`, Angular 20's new versions                                           | into the `tamu-js-1447` Docker volume        |        **58 s** |
| 5 Oct 2026  | home    | `npm ci` after the Prettier 3 bump (lock proof and install)                        | into the `tamu-js-1448` Docker volume        |        **59 s** |
| 5 Oct 2026  | home    | `npm ci`, Angular 19 baseline for the Angular 20 upgrade (#1447)                   | into the `tamu-js-1447` Docker volume        |        **62 s** |
| 5 Oct 2026  | office  | `npm ci`                                                                           | into the `tamu-js-dev-nm` Docker volume      |  **4 min 45 s** |
| 5 Oct 2026  | office  | `npm ci`                                                                           | into the bind-mounted Windows checkout       | **13 min 56 s** |

The two `office` rows of 5 October ran on the same machine, from the same lock file, within the same hour: **2.9 times
faster** in a volume, with everything else held constant. This is the cleanest before-and-after on
record for the volume work (#1402), because nothing but the destination differed.

The two 25 October rows are a before and after on the same machine within ten minutes (#2122): removing
those packages takes **32 packages out of every install** (1836 to 1804), which is not a measurable change
in `npm ci`'s time at this size. The full checks that ran with them (all projects, 3 min 5 s before and
2 min 47 s after, `docs/build-times/runs/`) do not measure the removal either: both were served almost
entirely from Nx's caches, so they show only that nothing failed.

## Dev servers

| Date       | Machine | What ran                                                                                                                                                                                        | Approach                                                                           |    Elapsed |
| ---------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------: |
| 5 Oct 2026 | office  | `nx serve aggiemap-angular` to first answer on `:4200`                                                                                                                                          | Angular 19, Vite dev server, volume `node_modules`                                 | 5 min 02 s |
| 6 Oct 2026 | office  | `nx serve gisday-angular` to first answer on `:4201`, 14:16 to 14:21 Central; Vite dependency bundling took several more minutes before the page drew                                           | Angular 22.1.8, Vite dev server, volume `node_modules`, main checkout bind-mounted |     ~5 min |
| 6 Oct 2026 | office  | `nx serve gisday-angular` against the local GIS Day stack (#1511), restarted with `--proxy-config` after setting aside a stale `.nx/workspace-data/machine-v3.db`, 17:02 to about 17:11 Central | Angular 22.1.8, Vite dev server, volume `node_modules`                             |     ~9 min |

## Azure builds

Recorded per stage rather than as one number, because a single total cannot show where the time
goes or which change moved it. **No Azure DevOps access is needed** - GitHub carries a start and an
end for every stage:

```
gh api repos/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/commits/<sha>/check-runs \
  --jq '.check_runs[] | "\(.name)  \(.started_at)  \(.completed_at)"'
```

### 5 October 2026, build on `7e1aa0fc` (the release candidate carrying #1413 and #1415)

| Stage                         |        Elapsed |
| ----------------------------- | -------------: |
| **Monorepo, the whole build** | **5 min 47 s** |
| Setup Last SHA                |           14 s |
| Dependencies Cache or Restore |           37 s |
| Lint Lint Affected            |     1 min 23 s |
| Build development             |     3 min 19 s |
| Build production              |     3 min 24 s |
| Tag Add Build Tags            |           48 s |
| GitHub `Lint / Affected`      |           31 s |
| GitHub `Build / Affected`     |     1 min 31 s |

**Do not add the stage times up.** Build development and Build production start one second apart and
run in parallel, as do the two GitHub checks, so the whole build is well under their sum.

This is the first build recorded with the esbuild `application` builder (#1403). The next one
recorded here can be compared stage by stage: a change to how the apps are built should move Build
development and Build production and leave Setup and Dependencies alone.

### The whole history, from Azure directly

Per-build totals can be pulled from Azure DevOps with the read-only PAT on the work machines. This
is how the table below was produced, and how to regenerate it rather than typing numbers by hand:

```bash
PAT=$(tr -d '\r\n' < /c/TAMU/gsvcs-local-secrets/ado_pat.txt)
AUTH=$(printf ":%s" "$PAT" | base64 -w0)
ORG=tamugeoinnovation
PROJ=d752bbdb-b2f5-492d-b50c-8817f8804ce8
curl -s -H "Authorization: Basic $AUTH" \
  "https://dev.azure.com/$ORG/$PROJ/_apis/build/builds?definitions=19&\$top=200&queryOrder=finishTimeDescending&api-version=7.1"
```

`$top` caps at 200, so older history needs `minTime` and `maxTime` windows. Azure retains about two
weeks; 21 September is as far back as it goes.

**287 successful builds, 21 September to 5 October**, median 5.6 minutes
overall, fastest 1.8, slowest 28.5:

| Day        | Builds | Median | Fastest | Slowest |
| ---------- | -----: | -----: | ------: | ------: |
| 2026-09-21 |      2 |    9.6 |     5.6 |    13.7 |
| 2026-09-22 |      2 |    8.6 |     8.3 |     8.9 |
| 2026-09-23 |      2 |   10.3 |     5.5 |    15.1 |
| 2026-09-24 |      6 |    9.0 |     5.9 |    14.3 |
| 2026-09-25 |     20 |    5.9 |     2.9 |    13.0 |
| 2026-09-26 |      5 |    8.3 |     3.0 |     8.6 |
| 2026-09-27 |      9 |    8.8 |     3.7 |    12.3 |
| 2026-09-28 |     48 |    4.6 |     1.9 |    14.7 |
| 2026-09-29 |     11 |    4.9 |     1.8 |     9.1 |
| 2026-09-30 |     33 |    4.8 |     2.2 |    10.0 |
| 2026-10-01 |     28 |    7.6 |     2.6 |    18.9 |
| 2026-10-02 |     44 |    6.0 |     2.1 |    28.5 |
| 2026-10-03 |      6 |   11.7 |     2.1 |    15.5 |
| 2026-10-04 |     33 |    2.9 |     2.0 |    13.9 |
| 2026-10-05 |     38 |    4.9 |     2.1 |    15.4 |

**This is not a trend line, and should not be read as one.** A build's duration depends on what that
commit affected, so a day's median mostly reflects what was being worked on. Reading an esbuild win
into 4 October against 5 October would be wrong in both directions: esbuild only merged on
5 October, and 5 October is the slower of the two by that measure.

What the table is good for is spotting a day that is out of character, and giving a baseline that a
deliberate change can be measured against stage by stage.

**Cross-checked against a second source.** Azure reports build 20261005.12 as 5.8 minutes; the same
build derived from GitHub's check-runs came to 5 min 47 s. Two independent routes agreeing is what
makes both methods here trustworthy.

## Releases

The Azure DevOps release that puts a build on dev or on production. These are **not** visible in
GitHub's checks - only the build is.

They cannot currently be pulled from Azure either. The Release Management API answers **HTTP 401**
with the PAT described above:

```
https://vsrm.dev.azure.com/tamugeoinnovation/<project>/_apis/release/deployments?definitionId=13
```

The PAT carries Build (read) but not **Release (read)**. Adding that scope would let these be
pulled directly and is the one thing standing between this table and filling itself in. Until then
the numbers have to come from whoever ran the release.

| Date       | Release       | Build                             |   Elapsed |
| ---------- | ------------- | --------------------------------- | --------: |
| 5 Oct 2026 | to dev        | 5 October candidate on `7e1aa0fc` | to record |
| 5 Oct 2026 | to production | the same build                    | to record |

## Smoke suite runs

The longest-running thing here. A run against a deployed environment loads every map and checks
every layer, so its duration says as much about the GIS services as about this code.

| Date          | Machine        | Environment                                                                                                                                                                                                              | Result                                                                                                                                                                             |                     Elapsed |
| ------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------: |
| 10 Nov 2026   | work-lab-leila | dev, `main-YHEYN3RL.js` (`3254b114e`), release scope, 6 workers, **#2822 branch** (the 3D test skips a basemap 3D refuses), started about 1:01 AM Central                                                                | 1,000 passed, 14 failed, 70 skipped, of 1,084; the 3D test passed in 1.5 min                                                                                                       |              **27 min 1 s** |
| 9-10 Nov 2026 | work-lab-leila | dev, `main-YHEYN3RL.js` (`3254b114e`), release scope, 6 workers, `development`, started 10:54 PM Central                                                                                                                 | 999 passed, 15 failed, 70 skipped, of 1,084; the 3D test timed out at 15.0, 15.5 and 15.0 min                                                                                      | 1.2 h (Playwright's figure) |
| 10 Oct 2026   | home           | local dev server, #1453 branch (`inject()` throughout), release scope, 6 workers, about 2:12 PM to 2:38 PM Central                                                                                                       | 430 passed, 1 failed (build banner, local only), 30 skipped                                                                                                                        |                **26.1 min** |
| 9 Oct 2026    | home           | production, `build-banner.spec.ts` only, from a worktree with no `node_modules` (#1459): first run installing the three packages into the volume / packages already there / a brand-new volume                           | 1 passed each time                                                                                                                                                                 |          19 s / 14 s / 16 s |
| 8 Oct 2026    | home           | **production**, `a4e04a7b` (build 20261008.15: the standalone work, #1571, #1579, #1580), release scope, 6 workers, 4:07:46 PM to 4:27:25 PM Central; cleared the 8 October release, tagged `dev-` and `prod-2026-10-08` | 397 passed, 0 failed, 0 flaky, 24 skipped, of 421                                                                                                                                  |             **19 min 39 s** |
| 8 Oct 2026    | home           | local dev server, #1568 branch rebased on `development` (all the standalone work and #1571), release scope, 6 workers, about 11:25 AM to 11:55 AM Central                                                                | 428 passed, 1 failed (build banner, local only), 1 flaky (bus route 48), 30 skipped                                                                                                |                **28.2 min** |
| 8 Oct 2026    | home           | local dev server, #1563 branch (AggieMap bootstrapped standalone), release scope, 6 workers, morning                                                                                                                     | 405 passed, 1 failed (build banner, local only), 30 skipped                                                                                                                        |                    22.1 min |
| 7 Oct 2026    | cloud (4 CPUs) | dev; **`bus.spec.ts` alone, #1473 branch**, one test per route, **2 workers**, 11:09:26 to 11:20:02 PM Central; CPU load about 10                                                                                        | 26 passed, 0 failed; 48 s median per route test (23 to 61 s)                                                                                                                       |             **10 min 36 s** |
| 7 Oct 2026    | cloud (4 CPUs) | dev; `bus.spec.ts` alone, #1473 branch, 6 workers, 11:00:10 to 11:09:06 PM Central; CPU load about 35                                                                                                                    | 24 passed, 2 flaky (routes 01 and NW4041 timed out at 120 s twice, passed on the third try), 0 failed; 80 to 130 s per route test                                                  |                  8 min 56 s |
| 7 Oct 2026    | cloud (4 CPUs) | dev; **`bus.spec.ts` alone, `development` (`300a3ff9`)**, one test for every route, 6 workers (2 tests), 10:51:25 to 11:00:04 PM Central                                                                                 | 2 passed; the every-route test took 8.5 min                                                                                                                                        |              **8 min 39 s** |
| 6 Oct 2026    | home           | dev, `8c7a9765` (#1526 service symbology, #1529), release scope, 6 workers, 18:58:07 to 19:20:00 Central; cleared the second 6 October release, tagged `dev-2026-10-06-4`                                                | 421 passed, 0 failed, 1 flaky (bus routes: one route did not draw within 30 s, passed on retry; #1473), 14 skipped, of 436. Men's Basketball passes again after #1434              |             **21 min 53 s** |
| 6 Oct 2026    | office         | dev, **Angular 22.1.8** (`279853c1`, build 20261006.6, tagged `dev-2026-10-06-2`), release scope, 6 workers, 07:43:33 to 08:09:54 Central                                                                                | 404 passed, 2 failed (Men's Basketball, #1431), 1 flaky, 14 skipped, of 420                                                                                                        |             **26 min 21 s** |
| 6 Oct 2026    | home           | dev, Angular 21 (`4d7f1d7a`), **#1426 release scope**, 6 workers, 06:51:57 to 07:14:41 Central                                                                                                                           | 404 passed, 3 failed (Men's Basketball, #1431), 0 flaky, 14 skipped, of 421                                                                                                        |             **22 min 44 s** |
| 6 Oct 2026    | cloud (4 CPUs) | dev, Angular 21; **#1426 branch**, framing only, the 70 release routes, 2 workers, 3:29 to 3:37 AM Central                                                                                                               | 62 passed, 1 failed (#1431), 7 skipped; 9.9 s per passing test                                                                                                                     |                 **7.7 min** |
| 6 Oct 2026    | cloud (4 CPUs) | dev, Angular 21; **`development`**, framing only, the same 70 routes, 2 workers, 3:18 to 3:29 AM Central                                                                                                                 | 62 passed, 1 failed (#1431), 7 skipped; 17.0 s per passing test                                                                                                                    |                **11.3 min** |
| 6 Oct 2026    | cloud (4 CPUs) | dev, Angular 21; #1426 branch, release scope, **4 workers**, 2:40 to 3:17 AM Central; CPU load median 21                                                                                                                 | 421 tests: 399 passed, 3 failed (#1431), 5 flaky, 14 skipped                                                                                                                       |                      37 min |
| 6 Oct 2026    | cloud (4 CPUs) | dev, Angular 21; #1426 branch, release scope, **6 workers**, 2:03 to 2:39 AM Central                                                                                                                                     | 421 tests: 395 passed, 4 failed (3 #1431, 1 load), 8 flaky, 14 skipped                                                                                                             |                      35 min |
| 5-6 Oct 2026  | cloud          | dev, Angular 21 (`4d7f1d7a`), full suite as on `development`, 2 workers, 23:58 to 01:56 Central                                                                                                                          | 748 passed, 3 failed (#1431, also on production), 5 flaky, 15 skipped, of 771                                                                                                      |              **1 h 58 min** |
| 5 Oct 2026    | home           | dev, Angular 20 (`ea4d52e0`; `045f1faf` from about 23:00), 22:10:54 to 23:41:23 Central, 2 workers. **Stopped** when Angular 21 was about to replace it on dev                                                           | 582 passed, 5 failed of 770 (2 development-only, fixed by #1461; 2 Men's Basketball, #1431; 1 move-in, during a release swap). 164 min of test time; framing 113 min of it (#1426) |   stopped at **1 h 31 min** |
| 5 Oct 2026    | GitHub         | production, run 37399982131, 20:36 to 21:53 Central                                                                                                                                                                      | 712 passed, 3 failed (Men's Basketball, #1431), 1 flaky, 23 skipped                                                                                                                |              **1 h 17 min** |
| 5 Oct 2026    | home           | dev, build 20261005.6                                                                                                                                                                                                    | 743 passed, 0 failed, 14 skipped                                                                                                                                                   |                      ~1.3 h |
| 5 Oct 2026    | home           | dev, build 20261004.44                                                                                                                                                                                                   | 743 passed, 0 failed, 14 skipped                                                                                                                                                   |                      ~1.9 h |
| 5 Oct 2026    | office         | dev, build 20261005.12 on `7e1aa0fc`                                                                                                                                                                                     | 743 passed, 0 failed, 14 skipped, 0 flaky                                                                                                                                          |              **1 h 36 min** |

The two home figures are reported to one decimal place because that is how they were recorded at the
time; they are not precise to the minute. Record the clock times from now on, not a rounded total.

Even allowing for that, the same suite against the same environment differed by something like half
an hour between those two runs, so treat a single number as weak evidence. Much of what it measures
is how fast the hosted GIS services answer that morning, not anything in this repository.

The 5 October office run is the first measured to the minute: 12:07 PM to 1:43 PM Central, two
workers, 743 tests. Its counts are identical to the home machine's run on the previous candidate,
which is what cleared the release.

**The same suite is two to three times faster on GitHub's runners than on a workstation.** Six
scheduled workflow runs, wall clock: 25, 32, 36, 37, 42 and 43 minutes, against 1.3 to 1.6 hours
locally. Development and production jobs run in parallel inside one workflow run, so a run's
duration is the slower of the two. Which of the two should gate a release is #1421.

Only a run on GitHub opens or closes a health issue. A local run, however it goes, does neither.

### Making a release check faster (#1426)

Three changes: a release check opens one framing route per map (70 on dev, against 421), the ArcGIS
SDK is downloaded once per worker instead of once per test, and the framing waits poll every 250 ms
instead of sleeping a second. Measured on 6 October from the cloud session's container, which has 4
CPUs, against dev serving Angular 21:

- **The code alone**, with everything else equal (the same 70 framing routes, 2 workers, back to back):
  **17.0 s to 9.9 s per test**, 42% less, and 11.3 to 7.7 minutes of wall clock. Same failure on both
  sides (`/events/mens-basketball`, #1431).
- **The whole release check**, 421 tests: 35 minutes at 6 workers and 37 at 4, against about two hours
  for the full 771 tests at 2 workers in the same container that night. Framing fell from 139 minutes of
  test time to 20.
- **That container cannot show the 10 to 15 minute target.** At 4 and 6 workers its CPU load sat at
  about 21 on 4 CPUs, every test slowed, framing included, and 6 workers were no faster than 4. The run
  measured the container, not the suite. A workstation measurement at 6 workers is still to be taken.
- **What is left is mostly `maps.spec.ts`** (71 tests, about 50 minutes of test time at 2 workers),
  event dates (13) and `bus.spec.ts`, whose every-route test took 7 to 11 minutes on its own and so is a
  floor that more workers cannot lower ([#1473](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1473)).

### One bus test per route (#1473)

Splitting the every-route bus test made it parallel, and more expensive in total. Each route now loads
its own map, about 48 s a test with the machine quiet, where the old test loaded the map once and spent
about 20 s on each route. So 25 routes cost about 20 minutes of test time instead of 8.5.

What is gained is the floor. The old test could only run on one worker, so no run could finish in less
than its 7 to 11 minutes. Now the longest bus test is about a minute, and the 20 minutes spread across
whatever workers there are: about 3.5 minutes on 6 workers with the CPUs to run them.

**The cloud container could not show that.** At 2 workers the split took 10 min 36 s against 8 min 39 s
before. At 6 workers its 4 CPUs were saturated (load about 35), every test slowed to 80 to 130 s, two
timed out before passing, and the run took 8 min 56 s. A workstation run at 6 workers is the
measurement still to take. In a full release check the bus tests share the workers with everything
else, so what matters there is that none of them is 8 minutes long.

### A click that cannot land, waited on for 45 minutes (#2822)

The release tier on dev took 1.2 hours on 9 November, and 45 minutes of it was one test. The 3D test
clicked every campus basemap while in 3D, including one the gallery disables there (a State Plane
vector basemap a scene cannot draw), and Playwright waited the whole 15-minute test timeout for the
button to enable, then twice more on retry. The test now skips a basemap marked unavailable, asserts
the mark, and gives each click 30 seconds.

Measured on one workstation, the same build on dev, release scope at 6 workers, back to back in the
night with nothing else running: **1.2 hours to 27 minutes.** The 3D test itself went from three
15-minute timeouts to a 1.5-minute pass. Both runs had the same 14 other failures, test for test, so the
difference is the test, not the environment. The rule this is an instance of: a
click on something that may be disabled gets its own short timeout, or a failure costs the whole test
budget.

### Starting a run from a clone in a volume (#3967, #3966)

Home, 30 November 2026, 9:31 AM to about 12:30 PM Central, nothing else running. `run-local.sh development one ...`, with
`--retries=0` for the counts. **Before** is `development` at `1b664cc23`, bind-mounting the checkout. **After** is the
#3967 branch at `18b1459bb`, running from a clone in a Docker volume. The run files are in
[`runs/`](build-times/runs), dated 30 November.

**Corrected 30 November 2026, 11 PM Central (#4061).** The "After" column was measured at `18b1459bb`, **before the
two commits that merged**: the `--depth=1` fetch (`8672c52aa`) and the five tries for a read (`cedc19956`). So these
numbers are evidence for the clone, not for the code on `development` today. The same ten starts are being rerun on
merged `development`, and this table gets the result or loses the claim.

| Ten starts each                                              | Before: lost at collection to ENOMEM                                      | After                                |
| ------------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------ |
| `one esri-runtime.spec.ts` (a file), one at a time           | 0 of 10                                                                   | -                                    |
| `one esri-runtime.spec.ts`, two at a time                    | 0 of 10                                                                   | -                                    |
| `one "3D is a globe"` (a name, a92's command), one at a time | **5 of 10**, at `retired.ts:28`, `:54`, `:62` and `outbound-links.ts:114` | **0 of 10**                          |
| Its elapsed time, the starts that ran                        | 250 to 290 s, median 267 s (5 runs)                                       | 197 to 242 s, median 214 s (10 runs) |

- **A name filter fails far more often, and load is not ruled out.** A file filter loads one spec; a name filter loads
  every spec, and some read the repository when they load, which is what failed through the share. Both sittings of
  29 November (5 of 15 and 13 of 15) used name filters. **This bullet said "the condition is the filter, not load", and
  that is wrong** (#4061): file-filter starts died too - `collide-before/try1-a`, and a112's first
  `event-dates.spec.ts` rerun, which read a tsconfig from global setup. The two were never tested separately, so
  the filter is a strong correlate and not the established cause.
- **About 50 s faster a start**, because collection reads the clone, not the Windows drive.

**Two runs at once from one checkout, three tries (#3966).** A scratch spec, never committed: it fails its first
attempt, so the retry records a trace, then holds the retry 22 s. The second run starts 9 s after the first.

|                                    | Before                                                                   | After                                           |
| ---------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------- |
| A run failed with the trace ENOENT | 2 of the 2 tries that got that far; the third lost a run to ENOMEM first | 0 of 3: all six runs flaky, as the spec intends |

**What the clone does not remove.**

- **Its setup still reads the checkout through the share:** one fetch, and each uncommitted file.
- **What that cost while it was being built:**
  - From empty clones, a full fetch failed twice in a row with "bad pack header". The run now fetches only the commit it runs.
  - Two runs at once each failed to read an uncommitted file twice in a row, 5 s apart. Those reads now get five tries, 10 to 40 s apart.
- **On the final measurement,** from empty clones, none needed a second try, so the five tries were not exercised.
- **Two earlier collision sets did lose starts and were left out of the table** (#4061): while the runner was being
  built it lost 1 of 6, and then three starts' first reads - one fetch, and both runs of one try. Only the clean third
  set was reported. So "no start is lost to ENOMEM", which is PR 4004's title, is **not shown by these runs**.
- **The scans themselves still happen.** `retired.ts` and `outbound-links.ts` read the repository at import, so every
  collection pays for them, even for specs nobody selected. The clone makes those reads cheap; it does not stop them.

## Page load

How long the main map takes to appear, and what it downloads first ([#1454](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1454)). Measured with
[`tools/load-timing`](../tools/load-timing/README.md): the median of 5 cold loads, each in a fresh
browser. "Phone" is a Pixel 7 on Fast 4G with a 4x slower CPU.

### Production, before any change

`prod-2026-10-08`, measured 11 October 2026 on the home machine, quiet.

|                                 |         Desktop |           Phone |
| ------------------------------- | --------------: | --------------: |
| First contentful paint          |          0.75 s |           5.3 s |
| Largest contentful paint        |          0.82 s |           5.5 s |
| Map ready                       |           6.3 s |          19.6 s |
| Application JavaScript, gzipped | 465 KB, 7 files | 465 KB, 7 files |

### Popups loaded when a popup opens

Two production builds served from this machine and measured alternately, twice each, on 11 October 2026:
`development` at `0d1fe8b9e` (before) and the popups change (after). Served locally, so the paint times
are lower than production's, which also crosses the network; compare the columns with each other, not
with the table above.

|                                          |  Before |   After | Before, again | After, again |
| ---------------------------------------- | ------: | ------: | ------------: | -----------: |
| Application JavaScript, gzipped          |  459 KB |  388 KB |        459 KB |       388 KB |
| Initial JavaScript, raw (from the build) | 1.62 MB | 1.33 MB |               |              |
| Phone: first contentful paint            |  4.88 s |  4.50 s |        4.87 s |       4.36 s |
| Phone: largest contentful paint          |  5.12 s |  4.74 s |        5.12 s |       4.60 s |
| Phone: map ready                         |  15.9 s |  15.6 s |        16.0 s |       15.6 s |
| Desktop: first contentful paint          |  0.28 s |  0.26 s |        0.26 s |       0.25 s |
| Desktop: map ready                       |   3.7 s |   3.6 s |         3.8 s |        4.4 s |

**What it shows.** 71 KB less JavaScript in the first download (15%), and the phone paints about 0.4 to
0.5 seconds sooner (8 to 10%), the same in both pairs. Map-ready time on the phone did not move in a way
these runs can show: its individual runs fall into two groups, about 12.5 s and about 15.9 s, in both
builds, so the wait is the GIS services, not the JavaScript. On a desktop nothing changed beyond run to
run variation.

### The All Maps pages kept out of the map's first download

Two production builds measured alternately, twice each, on 11 October 2026: `development` at `c3a7945a4`,
which has the popups change (before), and the All Maps change (after). The GIS Day stack was also running
on the machine.

|                                                 |  Before |   After | Before, again | After, again |
| ----------------------------------------------- | ------: | ------: | ------------: | -----------: |
| Application JavaScript on the map page, gzipped |  388 KB |  376 KB |        388 KB |       376 KB |
| Initial JavaScript, raw (from the build)        | 1.33 MB | 1.22 MB |               |              |
| Phone: first contentful paint                   |  4.54 s |  4.55 s |        4.49 s |       4.54 s |
| Phone: map ready                                |  15.8 s |  15.7 s |        15.8 s |       15.7 s |
| Desktop: first contentful paint                 |  0.29 s |  0.28 s |        0.26 s |       0.26 s |

**What it shows.** 12 KB less JavaScript downloaded by the map page (3%), and no change in paint time that
these runs can show. The build's initial files shrink by more than the page's download does, because part
of what left them is a library the map route still loads straight away, in its own file.

### lodash and colornames out of the first download

Two production builds on 11 October 2026: `development` at `c3a7945a4` (before) and the change (after),
neither with the All Maps change.

|                                                         |  Before |   After |
| ------------------------------------------------------- | ------: | ------: |
| Application JavaScript on the map page, gzipped         |  388 KB |  357 KB |
| Initial JavaScript, raw (from the build)                | 1.33 MB | 1.24 MB |
| Initial JavaScript, estimated transfer (from the build) |  298 kB |  271 kB |

**What it shows.** 31 KB less JavaScript downloaded by the map page (8%). **The paint timings taken with
these builds are not recorded as a result**: another session was building on the machine at the time, and
within one set of five the desktop's first paint ranged from 0.28 s to 1.9 s. They are to be re-taken on
a quiet machine and added here.

### Event definitions loaded after startup

Two production builds measured alternately, twice each, on 11 October 2026: `development` with the All
Maps change (before) and the event definitions change (after). The GIS Day stack was running on the
machine; the runs within each set were close to one another all the same.

|                                                 |  Before |   After | Before, again | After, again |
| ----------------------------------------------- | ------: | ------: | ------------: | -----------: |
| Application JavaScript on the map page, gzipped |  376 KB |  377 KB |        376 KB |       377 KB |
| Initial JavaScript, raw (from the build)        | 1.22 MB | 1.01 MB |               |              |
| `main`, raw (from the build)                    |  338 kB |  131 kB |               |              |
| Phone: first contentful paint                   |  4.56 s |  4.26 s |        4.57 s |       4.23 s |
| Phone: largest contentful paint                 |  4.81 s |  4.49 s |        4.82 s |       4.46 s |
| Phone: map ready                                |  15.7 s |  15.7 s |        15.7 s |       15.7 s |
| Desktop: first contentful paint                 |  0.36 s |  0.25 s |        0.27 s |       0.25 s |

**What it shows.** The phone paints about 0.3 seconds sooner (7%), the same in both pairs. The page
downloads the same amount of JavaScript as before: the definitions still arrive, a moment later, for the
notices. That is the part a second stage would remove.

### The trip planner's components loaded when a trip route opens

Two production builds on 11 October 2026: `development` with the All Maps change (before) and the trip
planner change (after), neither with the lodash or event definitions changes.

|                                                 |  Before |   After |
| ----------------------------------------------- | ------: | ------: |
| Application JavaScript on the map page, gzipped |  376 KB |  360 KB |
| Initial JavaScript, raw (from the build)        | 1.22 MB | 1.13 MB |

**What it shows.** 16 KB less JavaScript downloaded by the map page (4%). **The paint timings taken with
these builds are not recorded as a result**: the machine was busy, and one set's desktop first paint
ranged from 0.39 s to 1.15 s. To be re-taken on a quiet machine with the lodash timings.

### Maintenance and service parking load only their own spaces (#3824)

Two production builds served from the home machine on 26 November 2026, 8:27 to 9:00 PM US Central, ArcGIS
5.1, headless Chromium at 1280 by 720, each load in a fresh browser against production's services:
`development` at `86c9013d9` (before) and the change (after), all the before loads first. Measured as #1897
measured: "finished drawing" is the first moment the map probe's `drawing` stayed false for two seconds, counted
from the start of the page load. The machine was quiet: CPU at 5% before starting, and no other container but an
idle database.

|                                                     |  Before |  Before |  Before |  Before |  After |  After |  After |  After |
| --------------------------------------------------- | ------: | ------: | ------: | ------: | -----: | -----: | -----: | -----: |
| Maintenance Parking: spaces loaded                  |  44,980 |  44,980 |  44,980 |  44,980 |    427 |    427 |    427 |    427 |
| Maintenance Parking: layers settled (`ready`)       |   4.4 s |   3.6 s |   3.6 s |   3.6 s |  3.7 s |  3.3 s |  3.6 s |  3.7 s |
| Maintenance Parking: finished drawing               | 140.7 s |  89.0 s |  90.4 s | 115.6 s | 19.0 s | 17.8 s | 16.3 s | 22.0 s |
| Service and Loading Zones: spaces loaded            |  44,980 |  44,980 |  44,980 |  44,980 |    427 |    427 |    427 |    427 |
| Service and Loading Zones: layers settled (`ready`) |  12.9 s |   3.3 s |   3.2 s |   3.4 s |  3.3 s |  3.6 s |  3.2 s |  3.3 s |
| Service and Loading Zones: finished drawing         | 161.6 s | 107.4 s | 104.2 s | 125.8 s | 20.9 s | 19.2 s | 18.1 s | 17.0 s |

**What it shows.** Both maps finish drawing five to seven times sooner, in under half a minute where they took
one and a half to nearly three, with the same 427 spaces drawn: the before and after images in
`docs/screenshots/3824-parking-space-filters/` show the same points. As with #1897, the layers settle as fast
either way; the wait was the 44,555 spaces fetched and never drawn. The fourth load of each map is the one
photographed. `rns-spaces-layer`, which the probe also reports at 44,980, is the main map's reserved-space labels,
switched off (`visible: false`), so it fetches nothing here.

### Accessible and motorcycle parking load only their own spaces (#1897)

Two production builds served from this machine on 18 October 2026, ArcGIS 5.1.27, headless Chromium at
1280 by 720: `development` at `70f0e424b` (before) and the change (after), two loads of each map, all of
the before loads first. "Finished drawing" is the first moment the map probe's `drawing` stayed false for
two seconds, counted from the start of the page load. Other work may have been running on the machine.

|                                              | Before | Before, again | After | After, again |
| -------------------------------------------- | -----: | ------------: | ----: | -----------: |
| Accessible Parking: spaces loaded            | 44,980 |        44,980 | 1,263 |        1,263 |
| Accessible Parking: layers settled (`ready`) |  4.2 s |         6.5 s | 6.2 s |        4.6 s |
| Accessible Parking: finished drawing         |  104 s |         135 s |  21 s |         16 s |
| Motorcycle Parking: spaces loaded            | 44,980 |        44,980 | 1,016 |        1,016 |
| Motorcycle Parking: layers settled (`ready`) | 11.6 s |         4.2 s | 4.6 s |        4.3 s |
| Motorcycle Parking: finished drawing         |  177 s |         114 s |  21 s |         27 s |

**What it shows.** Both maps finish drawing five to eight times sooner, with the same spaces drawn. The
layers settle as fast either way, because ArcGIS loads a layer's description, not its features; the
wait was the features, fetched and processed for the whole campus and then not drawn.

### Zoneless: no zone.js in AggieMap or UES Operations

Two production builds on 18 October 2026, made the same way in Docker volumes: `development` at
`70f0e424b` (before) and the zoneless branch of [#1478](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1478) (after). Sizes are the build's own report.

|                                                            |              Before |     After |    Change |
| ---------------------------------------------------------- | ------------------: | --------: | --------: |
| `aggiemap-angular` initial files, raw                      |           851.79 kB | 812.09 kB | -39.70 kB |
| `aggiemap-angular` initial files, estimated transfer       |           211.88 kB | 199.62 kB | -12.26 kB |
| `aggiemap-angular` `polyfills` (zone.js), raw / transfer   | 35.88 kB / 11.68 kB |      none |           |
| `ues-operations-angular` initial files, raw                |           961.82 kB | 921.59 kB | -40.23 kB |
| `ues-operations-angular` initial files, estimated transfer |           238.28 kB | 225.96 kB | -12.32 kB |

**What it shows.** Each application's first download loses the zone.js polyfill, 35.9 kB raw and 11.7 kB
compressed, and about 4 kB more of Angular's code for working with a zone. That is about 6% of AggieMap's
initial transfer. No paint timings were taken: the machine was shared with other builds that evening, and
the earlier entries show what that does to them.

### interactjs, the click coordinates and the keyboard viewfinder out of the map's first download

Two production builds on 18 October 2026, home machine: `development` at `70f0e424b` (before) and the
change (after), each served by its own nginx container with the application's own `nginx.conf`, and
measured with `measure-load.js` on the main map (`/map/d`) and an event map
(`/parking/break-summer/map/d`), **3 cold loads each**, before and after alternately, four times. The
first two pairs, between 17:30 and 18:25 US Central, ran on a **heavily loaded** machine (about eight
other sessions building, checking and running smoke suites, one container at 1,300% CPU). The last two,
from 20:15, ran on a quiet one, apart from one container at 1,000% CPU by the end of the fourth. The
sizes are exact; the timings compare with each other only roughly.

The change, in three parts:

- **interactjs** (132 kB raw) was in every map's first download, desktop included. Only the phone's
  popup and its bus and trip planner panels use it, through the drag directive, but the directive was
  exported from the same index as the drag service the phone layout injects. The directive now has its
  own entry, the bus panels are loaded by their routes, and the phone's popup is rendered through a
  small wrapper that defers it `on immediate`.
- **The click coordinates and the keyboard viewfinder**, which show nothing until the map is clicked or
  moved with the keyboard, are deferred `on idle`; on the main map that also takes the clipboard package
  out.
- **Angular's `@defer` runtime joins the first download**, 3.7 kB of estimated transfer, which the first
  `@defer` anywhere in the application brings once.

| From the builds                                                      | Before |  After |
| -------------------------------------------------------------------- | -----: | -----: |
| Initial JavaScript and styles, raw                                   | 852 kB | 861 kB |
| Initial, estimated transfer                                          | 212 kB | 216 kB |
| JavaScript the main map page needs before its route renders, gzipped | 298 KB | 265 KB |
| The same for an event map, gzipped                                   | 345 KB | 316 KB |

Merged with `development` at `b089c341a`, after the deferred trip planner (#1924), the same two rows are
327 KB against 292 KB and 374 KB against 344 KB, and the initial files 236 kB against 239 kB of
estimated transfer: #1924 had already brought the runtime, and its time picker had brought Angular
Material into the initial files, which is fixed separately.

| Served and measured, median of 3                              | Before |  After | Before |  After | Before, quiet | After, quiet | Before, quiet | After, quiet |
| ------------------------------------------------------------- | -----: | -----: | -----: | -----: | ------------: | -----------: | ------------: | -----------: |
| Main map, desktop: application JavaScript downloaded, gzipped | 946 KB | 909 KB | 948 KB | 914 KB |        946 KB |       914 KB |        946 KB |       912 KB |
| Event map, desktop: the same                                  | 947 KB | 912 KB | 941 KB | 924 KB |        951 KB |       911 KB |        953 KB |       917 KB |
| Event map, phone: the same                                    | 901 KB | 874 KB | 901 KB | 874 KB |        901 KB |       874 KB |        901 KB |       874 KB |
| Main map, phone: the same                                     | 897 KB | 890 KB | 897 KB | 893 KB |        897 KB |       893 KB |        897 KB |       893 KB |
| Main map, phone: first contentful paint                       | 2.62 s | 2.91 s | 2.75 s | 2.82 s |        2.53 s |       2.85 s |        2.18 s |       2.85 s |
| Main map, phone: largest contentful paint                     | 5.73 s | 5.54 s | 5.60 s | 5.04 s |        5.39 s |       5.28 s |        4.60 s |       5.12 s |
| Event map, phone: first contentful paint                      | 2.66 s | 2.81 s | 2.66 s | 2.82 s |        2.52 s |       2.58 s |        2.18 s |       2.74 s |
| Event map, phone: largest contentful paint                    | 6.88 s | 6.52 s | 6.62 s | 6.29 s |        6.47 s |       5.98 s |        5.46 s |       6.41 s |
| Main map, phone: map ready                                    | 17.0 s | 18.1 s | 16.7 s | 16.7 s |        16.3 s |       17.1 s |        15.0 s |       16.9 s |
| Main map, desktop: largest contentful paint                   | 1.08 s | 1.20 s | 1.06 s | 0.84 s |        0.28 s |       0.90 s |        0.32 s |       0.29 s |

"Application JavaScript" here includes `@arcgis/core`, which the build now serves itself, so it does not
compare with the 376 KB in the sections above. The "before its route renders" rows are the files a page
imports statically from `main` and from its map route's lazy file, from the build's `--stats-json`.

**What it shows.** About 30 KB less JavaScript on a desktop, on the main map and on an event map (3 to
4%), and 27 KB less on a phone's event map, the same in every pair. A phone on the main map downloads
nearly the same as before, as it should: its popup, and interactjs with it, follows straight after the
page.

**The phone's first paint came later in all four pairs, by 0.1 to 0.7 s, and that is the `@defer`
runtime, not the deferrals.** One more phone load of each, with the files' timings, shows why. The first
paint comes from the application shell, before the map route's file is even requested, so nothing this
change takes out of the map route can bring it sooner; what it waits for is the initial files. Those
grew by 3.7 kB of transfer, the runtime and the chunks esbuild rearranged around it, and on Fast 4G with
a 4x slower CPU they finished arriving 70 ms later and painted 100 to 170 ms later (2.83 s against 2.69
s). The map route's own file then arrived sooner, 23 KB against 60 KB, finishing at 3.7 to 4.0 s against 4.2 s.
`development` has carried the same runtime since the deferred trip planner (#1924), so against today's
`development` this change does not move the first paint. The largest paint and map ready moved both ways
between pairs, by more than the change could explain.

**A first attempt was slower on a phone, and was changed.** Loading the phone's popup through its route
(`loadComponent`) made the router hold the whole phone layout, search box included, until the popup's
file had downloaded. In two alternating pairs taken that way, the phone's largest paint came later, not
sooner: 5.38 s against 5.95 s and 5.74 s against 6.33 s on the main map, 6.64 s against 6.95 s and
6.94 s against 7.17 s on the event map. The wrapper renders at once and defers only the popup.

**Looked at and left alone.** The 3D toggle is on screen at first paint, so deferring it would make it
appear late. The Aerial Imagery date slider, the Code Maroon alert and the notification panel come from
libraries whose index the first download imports anyway, so a `@defer` would not split them without a
second entry for each, for 7 to 17 kB raw apiece. The legend, layer list, basemap gallery and bus list
are route components or sidebar tabs; the sidebar reads its tabs once, so a tab inside `@defer` would
never be wired up.

## Switching to 3D and back

How long the main map takes to switch to 3D, and how long it is blank coming back to 2D, on dev's vector basemap and on
the raster one ([#1889](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1889),
[#1732](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1732)). Both were put down to the
vector basemap being a tile cache in EPSG:32139, so that the view changed reference and rebuilt on every switch; it is
`Hosted/VTBase4`, in Web Mercator, since [#3299](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3299).

### On dev after VTBase4, 29 November 2026

`dev-2026-11-26` (`57efe8b6b`, which carries the VTBase4 change), `https://dev.aggiemap.tamu.edu/map/d/settings`, home
machine, nothing else running. Headless Chromium in the Playwright container with software rendering (SwiftShader), 1280 x
720, one page per basemap, three switches each way, 3 seconds apart. **To 3D** is from the click until the view has
a framing and has not been drawing for a full second. **Blank in 2D** is from the click back until the map area is no
longer one flat colour, read from frames sampled every 150 ms (a blank frame is about 12 kB as PNG, a drawn one 550 to
860 kB). Two passes, 2:02 and 2:46 PM Central; the first pass's 3D times were lost to a fault in the measuring script, so
its 2D times are given beside the second's.

|                  | Vector (`Hosted/VTBase4`)                  | Raster (`FCOR/TAMU_Basemap_20261008`)            |
| ---------------- | ------------------------------------------ | ------------------------------------------------ |
| To 3D, drawn     | 25.5, 18.3, 22.1 s                         | 50.9 (first, cold), 18.9, 17.0 s                 |
| Blank back in 2D | 5.6, 4.4, 5.9 s (first pass 5.3, 3.0, 3.0) | 1.05, 0.74, 0.67 s (first pass 0.70, 0.68, 0.78) |
| 2D drawn         | 5.8, 4.6, 6.0 s                            | 1.7, 1.7, 1.4 s                                  |

**Before**, as the issues record them: to 3D **5.5 minutes** on the vector basemap against **2.0 minutes** on the raster
(#1889, by stopwatch in a browser); blank in 2D **3.3 to 3.9 s** against **0.6 to 0.8 s** (#1732, 12 October 2026, the
smoke suite's browser on a local server, also software rendering).

**What it shows.** Going to 3D now takes seconds, and the vector basemap is no slower than the raster: the minutes of
#1889 are gone, though a stopwatch in a real browser and a headless one are not the same instrument, so it is the
ratio between the basemaps, which is now about 1, that carries. Coming back to 2D is not better: the vector basemap still
leaves the map blank three to eight times as long as the raster, as in #1732's own measurement. So the change of
reference was not what made the return slow; the view on the vector basemap takes that long to draw again, on its own.

## Where the other records are

This file is for runs as they happen. Two existing records keep their own shape and are not folded
in here:

- [`docs/upgrades/angular.md`](upgrades/angular.md) - every Angular upgrade broken into eleven steps,
  with a duration for each, across Angular 16, 17, 18 and 19 (#1375). That per-step detail is what
  makes the forecast for Angular 20 to 22 possible, and a flat table would lose it.
- **CLAUDE.md**, under "Why checks run in a volume" - the per-task comparison that justified moving
  checks into a Docker volume (#1402, #1405).

A release's own timings - build, suite, deploy - belong in that release's notes under
`docs/releases/`, which is where someone looks when asking how long a release took.
