# The scripts in this repository

Every script here, what it does, how it runs, and when you would reach for it again. **Read this before
writing a script**: the one you need may exist under a name you would not have guessed.

Each row points at the script rather than repeating it. Every script carries a header comment saying what it
is for and why it exists, usually with the issue number, and that header is the authority - this page exists
so you can find the right header, not so you can avoid opening it.

**A new script gets its row in the same commit.** When a script's purpose changes, or it stops being used,
its row changes in the same commit. Nothing checks this today (see
[What is not checked](#what-is-not-checked)), so it is a habit rather than a gate.

## How to read the "Run by" column

| Value | Meaning |
| --- | --- |
| **By hand** | You run it, from Git Bash, when you need it |
| **CI** | A GitHub Actions workflow or the Azure pipeline runs it on every pull request |
| **Install** | `npm` runs it as a `postinstall` step |
| **Scheduled** | A workflow runs it on a timer |
| **Library** | Not run on its own: another script sources it |
| **Data** | Not a script at all: a file a script reads |

## Before you push, and before you open a pull request

| Script | What it does | Run by | When again |
| --- | --- | --- | --- |
| [`pre-pr-check.sh`](../scripts/pre-pr-check.sh) | Checks a branch the way its pull request will be checked - title format, closing reference, release notes, images, the scripts' own tests, then the whole check below. Its last line goes in the pull request body | By hand | Every pull request, docs-only ones included. Open only when it exits 0 |
| [`check-in-volume.sh`](../scripts/check-in-volume.sh) | Runs `nx affected -t lint,test,build` for a branch inside a Linux clone kept in a Docker volume, skipping what each CI workflow skips, building in production configuration, then running `lint.yml`'s own steps | By hand (and by `pre-pr-check.sh`) | Before every push. A bug fix passes its project list instead of `affected` |
| [`volume-name.sh`](../scripts/volume-name.sh) | One answer to "which issue is this branch for", so the check and the sweep cannot disagree about which volume belongs to which branch | Library | Never directly. Change it only when branch naming changes |
| [`docs-only-change.sh`](../scripts/docs-only-change.sh) | Reads changed paths on stdin and says whether the change is documentation only, so Azure can skip install, lint and build | CI (Azure) | Never directly |
| [`run-script-tests.sh`](../scripts/run-script-tests.sh) | Runs every `scripts/*.test.sh` to the end and fails if any failed | CI (`scripts-tests.yml`), and by hand | After changing any script here. Every script in this folder has a `.test.sh` beside it; a new one should too |

## The checks CI runs on every pull request

These are the `lint.yml` steps. `check-in-volume.sh` runs the same ones, so a local check fails for the same
reasons CI does.

| Script | What it does | Run by | When again |
| --- | --- | --- | --- |
| [`check-format.mjs`](../scripts/check-format.mjs) | Fails when a file the branch changed is not formatted by the repository's Prettier. Only changed files, deliberately: reformatting everything at once would conflict with every branch in flight | CI | Never directly - run `npx prettier --write` on what it names |
| [`check-line-endings.mjs`](../scripts/check-line-endings.mjs) | Fails when a tracked text file has CRLF endings, other than the two that must keep them | CI | When adding a file that genuinely needs CRLF: add it to the script's allowed list, with why |
| [`check-spec-types.mjs`](../scripts/check-spec-types.mjs) | Type-checks the spec configuration of every project the branch changes. Vitest and Jest do not type-check specs, and `nx lint` does not either | CI | `--all` to refresh `spec-type-errors-known.txt` after fixing some |
| [`check-strict-libs.mjs`](../scripts/check-strict-libs.mjs) | Type-checks the library configuration of every strict project the branch changes. A library with no `build` target is otherwise never compiled with its own `tsconfig.lib.json` | CI | `--all` when making another library strict |
| [`check-parked-code.mjs`](../scripts/check-parked-code.mjs) | Holds `docs/parked-code.md`, the `parked/*` tags and the `parked` issues to each other, so none can go stale | CI | Never directly. Read it when parking code, so the three agree |
| [`check-gis-differences.mjs`](../scripts/check-gis-differences.mjs) | Fails when a development-to-production GIS service difference is worked around in code and missing from `docs/gis-service-differences.md` | CI | Never directly. It fires when you add to `READ_FROM_PRODUCTION_ON_DEVELOPMENT` |
| [`tools/security-findings/install-scripts.mjs`](../tools/security-findings/) | Checks the lock for a package whose install script is not reviewed into `allowScripts` | CI | When a dependency adds an install script |
| [`tools/security-findings/audit-signatures.mjs`](../tools/security-findings/) | Verifies the registry's signatures for the locked packages | CI | When investigating a signature failure |
| [`check-no-view-engine.js`](../scripts/check-no-view-engine.js) | Fails the install if any package is a View Engine Angular library, which Angular 16 cannot use | Install | Never directly. It guards what #1220 removed |
| [`service-worker-workaround.js`](../scripts/service-worker-workaround.js) | Patches the installed service-worker package after install | Install | Never directly |

## Cutting a release

The order is in [`docs/releases/README.md`](releases/README.md); these are the scripts it uses.

| Script | What it does | Run by | When again |
| --- | --- | --- | --- |
| [`collate-release-notes.mjs`](../scripts/collate-release-notes.mjs) | `--check` validates every entry in `docs/releases/unreleased/` - its front matter, its file name against its issue, and that each image path resolves. Without it, gathers them into one release's notes | CI (`--check`), and by hand at a release | `--check` before every release. `--write` when cutting one |
| [`tag-build.sh`](../scripts/tag-build.sh) | Tags the commit a build came from: `dev` when it reaches development, `prod` when promoted. Refuses a production tag on a commit with no `dev-*` tag, and refuses to record one build as two releases | By hand | Every build that reaches an environment. `--force '<why>'` records an override in the tag itself |
| [`stamp-build.sh`](../scripts/stamp-build.sh) | Stamps the commit, date and build type into the built JavaScript, so a deployed page can say which commit it came from | CI (Azure) | Never directly |
| [`smoke-deployed.sh`](../scripts/smoke-deployed.sh) | Says which of the smoke suite's tracked changes the build an environment serves does not carry yet | By hand | **When a smoke check fails and you suspect the deployed build is older than the check.** Also before testing a build, to know what is in it |

## Testing a deployed environment

Nothing in the pull request checks notices when a map breaks without a release. These do.

| Script or tool | What it does | Run by | When again |
| --- | --- | --- | --- |
| [`test/smoke/aggiemap/run-local.sh`](../test/smoke/aggiemap/README.md) | Runs the AggieMap smoke suite from this machine in the Playwright container, with the same per-environment settings as the scheduled workflow. Three tiers: `quick`, `release`, `full` | Scheduled (nightly, on GitHub) and by hand | Every dev build (`quick`), and before production (`release`). [`docs/testing.md`](testing.md) maps a request to a tier |
| [`tools/builder-inventory`](../tools/builder-inventory/README.md) | Covers the maps that cannot be reached by URL because a builder needs choices first: records where every combination lands, with a shareable link to each | By hand | After changing a builder, or when a destination is in doubt |
| [`tools/visual-baselines`](../tools/visual-baselines/README.md) | Photographs every map in an environment, keyed by release tag, so a change that moves the symbology of every map at once can be reviewed instead of guessed at | Scheduled (on the cluster) and by hand | **Step 8 of a release**, after it reaches an environment. A "before" only exists if somebody took it |
| [`capture-screenshot.sh`](../scripts/capture-screenshot.sh) | Takes one screenshot of a deployed page straight into the repository | By hand | Every before/after image for an issue, a pull request or the release notes. Take the "before" while it is still true |

## Asking the GIS services what they actually publish

Before changing a definition or a popup template, ask the service. Four faults in one week looked like a
field rename and not one of them was. These tools are how you ask.

| Tool | What it does | Run by | When again |
| --- | --- | --- | --- |
| [`tools/layer-titles`](../tools/layer-titles/README.md) | Asks every service what it calls each layer, and reports where a definition's `title` overrides it | By hand | Before overriding a title, and when auditing the overrides |
| [`tools/layer-order`](../tools/layer-order/README.md) | Compares each map's layer list order with the publisher's | By hand | When a layer list reads oddly |
| [`tools/layer-symbology`](../tools/layer-symbology/README.md) | Writes [`docs/layer-symbology.md`](layer-symbology.md): every layer on every map, and whether its symbology comes from the map, the portal item or the service | By hand | After a symbology change, and when deciding whether an override is still needed |
| [`tools/layer-symbols`](../tools/layer-symbols/README.md) | Compares a published picture marker's declared size with the image it actually ships, which Esri squeezes to fit | By hand | When a marker looks stretched or squashed on the map or in the legend |
| [`tools/event-dates`](../tools/event-dates/README.md) | Asks whether the maps' `eventDates` still match what the athletics site publishes | By hand | Each season, and when an event map shows the wrong dates |
| [`tools/network-detour`](../tools/network-detour/README.md) | Checks the campus routing network against the straight line, to find missing connections, wrong one-ways and disconnected islands | By hand | When a trip planner route looks wrong. Nothing else checks this |
| [`event-map-monitors.mjs`](../scripts/event-map-monitors.mjs) | Lists the uptime monitors every event map needs, one per production layer, read from the definitions rather than remembered | By hand | **Whenever an event map is added or its layers change**, then create the monitors it names |

## Running GIS Day on one machine

[`docs/gisday-local.md`](gisday-local.md) explains each step and what works locally.

| Script | What it does | Run by | When again |
| --- | --- | --- | --- |
| [`gisday-local.sh`](../scripts/gisday-local.sh) | Runs the whole GIS Day stack in Docker here: database, Redis, `gisday-nest`, `gisday-angular` | By hand | Any GIS Day work that needs the site running |
| [`gisday-site-proxy.js`](../scripts/gisday-site-proxy.js) | Serves the dev server as another GIS Day site, replacing the site token the deployed container would, and telling the API which site the page is on | By hand (via `gisday-local.sh web --site`) | When testing a site other than the default |
| [`gisday-auth0-dev.ps1`](../scripts/gisday-auth0-dev.ps1) | Builds the GIS Day **development** Auth0 tenant so the local site signs in without touching production | By hand, in PowerShell | Setting up a machine, or after the dev tenant is changed |
| [`gisday-local-static.conf`](../scripts/gisday-local-static.conf) | nginx settings for serving a built `gisday-angular` locally | Data | Never directly |

## Housekeeping and reporting

| Script | What it does | Run by | When again |
| --- | --- | --- | --- |
| [`tidy.sh`](../scripts/tidy.sh) | Removes what finished branches leave behind: worktrees whose pull request merged, and `tamu-js-<issue>` volumes whose issue is closed. Reports the Docker disk image's size and, past the compaction point, the steps to reclaim it | By hand, and automatically by `check-in-volume.sh` when the disk is low | When a machine is filling up. `--remove-orphans` for `wt-*` folders git no longer lists |
| [`unopened-branches.sh`](../scripts/unopened-branches.sh) | Lists branches on a fork holding work nobody can see: ahead of `development`, never opened as a pull request. Read-only | By hand | Periodically, and before deleting branches in bulk |
| [`security-tables.sh`](../scripts/security-tables.sh) | Prints "the tables" for a commit: vulnerabilities, how far each direct dependency is from the latest it may take, and what `knip` finds unused | By hand | Whenever the three tables are asked for |
| [`run-times.sh`](../scripts/run-times.sh) | Records one run's elapsed time in its own file under `docs/build-times/runs/`, when `BUILD_TIMES_RECORD=1` is set | Library | Never directly. Turn the variable on when measuring, before and after |
| [`run-times-report.sh`](../scripts/run-times-report.sh) | Prints every recorded run as one CSV table | By hand | When comparing measurements |
| [`tools/load-timing`](../tools/load-timing/README.md) | Measures a page's first load in the Playwright container, so a change meant to make it faster can be shown to have done it | By hand | Before **and** after any change meant to speed up a page |
| [`tools/build-agent`](../tools/build-agent/README.md) | A self-hosted Azure Pipelines Linux agent in a container, so the pipeline can build on our own machines | By hand, on a machine that hosts one | Setting up or restarting an agent |

## Files that are not scripts

| File | What it is |
| --- | --- |
| [`spec-type-errors-known.txt`](../scripts/spec-type-errors-known.txt) | The spec configurations that already had type errors when `check-spec-types.mjs` was added, each with its reason |
| [`event-map-layers.generated.json`](../scripts/event-map-layers.generated.json) | The layers each event map draws, written by `event-map-monitors.mjs` for its `--offline` mode |

## What is not checked

**Nothing fails when a script is added without a row here.** This repository has no pre-commit hook, so the
equivalent would be another `scripts/check-*.mjs` run from `lint.yml`, as
[`check-gis-differences.mjs`](../scripts/check-gis-differences.mjs) and
[`check-parked-code.mjs`](../scripts/check-parked-code.mjs) already are.

That is worth knowing because this repository's own history argues for it: `check-gis-differences.mjs` exists
because about fifty GIS differences accumulated under a rule that said "also update the page", and
`check-format.mjs` exists because formatting drifted to 433 files under a rule nobody enforced. A page that
depends on everyone remembering is the kind of page that goes stale.

Adding that check is its own change, not part of this one.
