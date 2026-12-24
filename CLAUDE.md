# CLAUDE.md

Guidance for Claude Code working in this repository. This file is loaded automatically at
the start of a session.

## Setting up this repository

If the user asks you to set this up, install it, get it running, or anything similar:
**follow [CLAUDE_SETUP.md](CLAUDE_SETUP.md) and work through its phases in order.**

Do not follow the devcontainer or nvm paths in [GETTING_STARTED.md](GETTING_STARTED.md)
unless the user specifically asks for one. That guide is written for a person choosing a
setup by hand, and its "Recommended" label refers to the devcontainer path, which is not how
this repository is normally set up with Claude Code. CLAUDE_SETUP.md covers the same ground
as its Path 5, ordered as verifiable steps with an expected result after each one.

## What this repository is

An [Nx](https://nx.dev) monorepo holding the Texas A&M GeoInnovation Service Center's web
work: AggieMap (`aggiemap.tamu.edu`), the event and parking maps built on it, GIS Day, and
the shared libraries behind them. A change to a shared library can affect several apps.

## Where things are written down

Thirteen places, each with one job.

| Where | What belongs there |
| --- | --- |
| This file | The lasting rules: how to build, test, release and open a pull request here. Anything still true next month. |
| [`docs/scripts.md`](docs/scripts.md) | Every script and tool in this repository, what it does, how it runs and when to reach for it again. **Read it before writing a script**: the one you need may exist under a name you would not have guessed. A new script gets its row in the same commit. |
| [`docs/map-layers.md`](docs/map-layers.md) | Where a layer's symbology, title and order come from, how to override each, and when an override is right. Read before hard-coding anything about how a map looks. |
| [`docs/testing-maps.md`](docs/testing-maps.md) | Which signal to wait for when a test needs a map to be finished, and why `ready` is not the one for a screenshot. |
| [`docs/build-times.md`](docs/build-times.md) | How long runs and page loads take, so a change meant to speed something up can be shown to have done it: before-and-after comparisons and what they show, and the run files in [`docs/build-times/runs/`](docs/build-times/runs) the scripts write when asked. Measurements, not rules. |
| [`docs/gisday-local.md`](docs/gisday-local.md) | How to run the whole GIS Day site on one machine with `scripts/gisday-local.sh`: the containers, the settings kept outside the repository, and what works locally and what does not. |
| [`docs/gisday-migrations.md`](docs/gisday-migrations.md) | How the GIS Day database schema is changed: the migration commands, the process from entity to production, and what has been proven. Read before editing a GIS Day entity, **and before changing any production GIS Day data**: it says where the scripts that do that are kept. |
| [`docs/upgrades/README.md`](docs/upgrades/README.md) | The modernization plan: how far behind each of Angular, NestJS, Nx, TypeScript and ArcGIS is today, the order the remaining steps have to be taken in, and which of them gate the others. Updated in the same pull request as the step it describes. |
| [`docs/parked-code.md`](docs/parked-code.md) | Code deleted because the service it called went away, and that we expect to want again: which `parked/*` tag holds it, why it went, and what has to be true to bring it back. Read before re-writing something that feels like it must have existed once. |
| [`docs/releases/unreleased.md`](docs/releases/unreleased.md) | Day-to-day state **anyone** picking this up needs: what has merged since the last production release, where it is deployed, what still needs a decision, and work in flight. [`CLAUDE_SETUP.md`](CLAUDE_SETUP.md) sends a new session here first. |
| The `cloud-mailbox` branch | The cloud session's current batch (`cloud/TASKS.md`) and its reports (`cloud/reports/`). Written by the desktop and cloud sessions; never merged. See [The cloud session](#the-cloud-session). |
| The private `work-mailbox` repository | Every machine's current batch (`<name>/TASKS.md`), status and reports (`<name>/reports/`), for every project, on the `work-mailbox` branch of the private `TamuGeoInnovation/work-mailbox`. Written by the directing and listening sessions; never merged. Private so reports can name private files, servers and machines. See [The work machine](#the-work-machine). |
| The maintainer's handoff page | One person's own cross-machine notes, so he can stop on one machine and resume on another. Private, not linked from this repository, reached by pasting a pickup prompt. |

**The handoff page is for one person, so it cannot be where anything else lives.** If a fact matters to
anybody but him — a decision, a gotcha, something in flight, a number someone might check — it goes in
this file, in `unreleased.md`, or in a GitHub issue *as well*. A page only one person can open looks
like a record and is not one.

That also means the work-in-flight section of `unreleased.md` stays complete on its own. It is not a
summary of the handoff page, and a reader who cannot open that page must not be missing anything.

Claude's auto memory is currently on here, so some state also lives in a per-machine folder that no
other machine sees and that is not in git. Whether to turn it off, as the C# repository did, is #1156.

## Things that are easy to get wrong

**The trunk is `development`, not `master`.** `master` was abandoned in 2022 and is hundreds
of commits stale. Branch from `development` and target it in pull requests.

**Node runs in Docker, not on the host.** Machines here generally have no usable host Node.
Run Nx as `node node_modules/nx/dist/bin/nx.js`, not bare `nx` or `npx nx` — `node_modules/.bin`
may not be populated. CLAUDE_SETUP.md has the full command.

**Build to typecheck, don't rely on tests.** Most libraries have no `build` target, so
`nx build <library>` answers `Cannot find configuration for task` and checks nothing. `nx test` only
compiles what the specs import, and `nx lint` does not typecheck at all.

**Commit, then run this before every push, and read its exit code** (a bug fix may run less; see
[Fixing a bug quickly](#fixing-a-bug-quickly)):

```bash
scripts/check-in-volume.sh <branch>
```

From Git Bash, in the main checkout or any worktree. It runs `nx affected -t lint,test,build` against
`origin/development` in a Linux clone of the branch kept in a Docker volume (`tamu-js-<issue>`), skips
for each target the projects that target's own workflow excludes (lint from `lint.yml`, test from
`test.yml`, build from `build.yml`, so it lints everything CI lints; #1475), builds in the
configuration `build.yml` builds with, today `--configuration=production`, so a bundle budget or an AOT
template error fails it as it fails CI (#1938, #2067), then runs `lint.yml`'s
steps outside Nx, today `npx tsc -p test/smoke/aggiemap` (#2286), writes a log, and exits with the
check's exit code, which fails if any target or step failed. A `lint.yml` step it cannot run as CI does
stops it before it starts. `bash scripts/check-in-volume.test.sh` tests how it reads those lists, the
build's configuration and the steps, and `bash scripts/run-times.test.sh` the run-time files it writes (both from Git Bash, as above). **It checks only what is committed**; uncommitted edits are not seen. `all` in place
of `affected` checks every project. Run `git fetch origin` first if `origin/development` is old.

**Before opening a pull request, run this, and open it only when it exits 0, docs-only changes included:**

```bash
scripts/pre-pr-check.sh <branch> '<title>' .pr-body.md [projects] [--label no-visible-change] [--closes <n>,<n>]
```

It checks the branch the way its pull request will be checked: the drafted title and body against the same code CI
runs (the title format, a `Closes #N`, a release-notes entry or the `no-visible-change` label, before/after images for a
visible change), the scripts' and tools' own test suites when the branch touches them, and then
`scripts/check-in-volume.sh` (projects as in a bug fix's list, or `affected` without one). Its last line,
`pre-pr-check: Exit 0`, goes in the pull request body. The maintainer's decision after 24 November 2026, when several
pull requests opened red for things a local run would have caught: a docs change nobody checked, and a body with no
closing reference (#3508). It cannot catch a flaky test: one that fails on a pull request that did not touch its project
gets an issue and a fix that day, proven by running it many times before and after (#3506).

**Not one app you picked — every affected app.** Building only the app you were working in is what the
advice used to say, and it is not enough: a change to a shared library can break an application you
have never opened. On 30 September a 969-byte growth in the notification component's stylesheet pushed
`correction-lite-angular` past its 1 MB bundle budget. `aggiemap-angular` built fine. The failure was
found by CI, twice, because lint and unit tests had been run and a build had not.

Budgets are part of the build, so a purely additive change can fail it without a line of bad code.

**Do not pipe `nx` output into `tail`, `head` or `grep`.** The pipeline's exit code hides the
task's, so a task that never ran still looks like a pass. Redirect to a file, capture the
exit code on its own line, then filter the file.

**Do not draw a test's sample from the rows under test.** On 9 November 2026 two machines spent about two hours
proving the buildings layer could not be clicked: each took the first features of a `queryFeatures` in the view,
which answers in `objectid` order, and the low ids were exactly the unnumbered rows the layer's filter exists to
remove. Over every building in the view it was 105 of 105 numbered hit and 0 of 73 unnumbered: the filter working.
Name the features, or take every one and report each population separately, and assert `view.hitTest` finds the
layer, not that a popup opened. [`docs/testing-maps.md`](docs/testing-maps.md#taking-a-sample-of-features-to-click)
has the case (#2794).

**Do not edit files while the dev server is compiling them.** Its source is bind-mounted live, so a
build picks up partial edits and reports on a state that never existed. Checks are unaffected: they run
on a fetched commit, so editing while one runs is safe.

**Why checks run in a volume.** With the source and `node_modules` bind-mounted from Windows, every
file read crosses the Windows-to-Linux boundary. Measured on a quiet machine on 4 October (#1402):

| Task | Bind-mounted | `node_modules` in a volume | Whole clone in a volume |
| --- | --- | --- | --- |
| `test maps-esri` | 80-180 s | 113 s | 15 s |
| `lint ts-events-ngx` | 54-59 s | 18 s | 5 s |
| `build mailroom-angular` | 95-162 s | 19 s | 29 s |
| 4 projects' tests, `--parallel=8` | 199 s | - | 24 s |
| `npm ci` | 43 min (under load) | 105 s | 116 s |

On its first real use, a full affected check ran 131 tasks in its first four minutes, against about 42
an hour before. The script keeps the Nx cache in the volume, so an unchanged task replays in about a second, and runs
with `-m 16g` and `--parallel=8` (peak memory measured: 10.4 GB). Do not add `--skip-nx-cache`.
On a smaller machine, set `CHECK_MEMORY` (default `16g`) and `CHECK_PARALLEL` (default `8`) to lower them (#2498).

**A check that covers all of GIS Day runs with `CHECK_PARALLEL=1`.** Measured on 24 November 2026 at the default 16 GiB
([`docs/build-times.md`](docs/build-times.md#a-gis-day-wide-check-at-each---parallel-3000)), the eleven GIS Day projects
passed in about 6½ minutes at 1 and at 2. At 4 the run was killed for memory, and at the default 8 it had not finished
after nearly two hours: it sat at the limit, neither failing nor progressing. When the run fails with tasks killed for
memory, the script says so and names these two settings (#3000). A run stuck at the limit cannot be detected, so a GIS
Day-wide check still going after 15 minutes is in that state: stop it and run again at 1.

**That 16 GiB is reserved per run, not per project, so two checks cannot share one machine at the defaults.** A run
scoped to a single project asks Docker for exactly as much as `affected` does; scope changes how long it takes, not what
it reserves. Docker on the work computer allows 31.25 GiB, so two runs asking 16 GiB each do not both fit, and the one
that asks second is killed for memory - which reads as a test failure, not as a resource problem. On 23 November 2026 two
chats started a check within minutes of each other, each believing it was safe because one of them was "only one
project", while `laptop` had an affected check killed for memory twice the same evening. If two genuinely have to run at
once, one of them takes `CHECK_MEMORY=8g CHECK_PARALLEL=4` - **both knobs, not just the memory**, because halving the
memory alone leaves the same eight tasks fighting over less of it (#3363).

**That pairing is measured, and it stands.** On 30 November 2026 an ordinary affected set - lint and test for 34
projects, five Angular apps built in production configuration - ran at `8g`/`4` beside a second check three times,
with a cold Nx cache each time, and passed all three, in about 9 minutes of check time. Nothing was killed for memory
at any setting tried, so #3622's build failure was not this. More memory bought nothing: `12g`/`4` was the slowest of
the three configurations measured. What decides whether two checks fit is the total against Docker's 31.25 GiB, not how
the slack is divided -
[`docs/build-times.md`](docs/build-times.md#two-checks-sharing-one-machine-at-each-setting-3913) has the runs (#3913).

**Stopping a check does not stop its container.** Killing the wrapper leaves the container running and still holding its
full reservation, invisible unless you look for it. Find it by its **volume**, never by name or uptime, and remove only
your own - two checks running at once give you two anonymous containers, and guessing kills someone else's run:

```bash
docker ps --filter ancestor=node:24.22.3
docker inspect --format '{{.Name}} | {{range .Mounts}}{{.Name}} {{end}}' <id>   # tamu-js-<issue> names the run
```

**A volume and a worktree both last until the branch merges, and nothing used to remove either.** That is
how the work computer reached **0 bytes free of 1,907 GB** on 24 November 2026: 460 worktrees at 589 MiB
(about 271 GB) and 323 `tamu-js-*` volumes at 2.7 GiB (about 853 GB, inside the WSL2 disk image). No check
of any kind could run on it. **A check sweeps before it runs.** Below `CHECK_SWEEP_FREE_GB` (60 GiB) `scripts/check-in-volume.sh` runs
`scripts/tidy.sh --yes` first - removing worktrees whose pull request has merged and `tamu-js-<issue>`
volumes whose issue is closed - and only then refuses, below `CHECK_MIN_FREE_GB` (20 GiB). The watermark is
well above the threshold on purpose: a sweep that waits until a check is already blocked has waited too
long, and a guard on its own only turns an outage into a chore that nobody does. `bash scripts/tidy.sh`
reports without removing anything, on any machine. **Removing a volume frees space inside the Docker disk image, which never shrinks on its own.** Every check
adds about 2.6 GiB to that file for good, which is how it reached 975 GB unnoticed. Every sweep now prints
its size and, past `TIDY_IMAGE_MAX_GB` (300 GiB), the four steps that reclaim it: stop Docker Desktop,
`wsl --shutdown`, compact `docker_data.vhdx` with `diskpart` as Administrator, start Docker Desktop.
**Compacting is never automatic**, because stopping Docker kills any check another session on the same
machine is running, and a check killed mid-write leaves the stale Vite cache and Nx task record that hang
the next start in somebody else's checkout (#2650, #3406).

**Record how long something takes when you are measuring it, not otherwise.** `scripts/check-in-volume.sh`
and `test/smoke/aggiemap/run-local.sh` print the elapsed time of every run. With `BUILD_TIMES_RECORD=1`
they also write a small file into [`docs/build-times/runs/`](docs/build-times/runs) in the checkout they
were run from: the start in US Central, the machine, what ran, the result and the elapsed time (#1593).
Commit those files with the work they measure; `bash scripts/run-times-report.sh`, from Git Bash, prints them as one
table. `BUILD_TIMES_MACHINE` names the machine (e.g. `home`, `office`); the hostname is never used,
because this repository is public.

Recording used to be automatic, and for two days every pull request carried a run file. It answered what
it was for - how long checks and smoke runs take, and how much the Docker volume saved - and after that
it was noise (#1647). The files recorded then are kept.

**When you are measuring, take the "before" first.** A single duration proves nothing on its own — the
same run measured before and after a change is what shows whether the work paid off, and the "before"
cannot be taken afterwards. The volume migration is provably 5 to 12 times faster only because someone
measured the slow way first (#1415). Take both on a machine doing nothing else, and put the comparison
and what it shows in [`docs/build-times.md`](docs/build-times.md), with anything timed by hand.

**Times are US Central, and `TZ=America/Chicago` will lie to you.** Every clock time reported to the
maintainer, and every timestamp written into an issue, a pull request, release notes or
`docs/build-times.md`, is US Central with the zone named — not UTC, and not whatever a container's
clock says. Elapsed durations are just durations and need no zone.

Git Bash on these machines has no tz database, so `TZ=America/Chicago date` **silently returns UTC
and labels it `GMT`**. It gives a wrong answer that looks like a right one, with nothing to warn you.
Convert with PowerShell, which has Windows' own timezone data and applies daylight saving itself, so
the same call is right in CDT and CST:

```powershell
[System.TimeZoneInfo]::ConvertTimeFromUtc(
  [DateTime]::UtcNow,
  [System.TimeZoneInfo]::FindSystemTimeZoneById('Central Standard Time'))
```

The id stays `Central Standard Time` all year; Windows handles the summer change. Playwright
containers run in UTC for the same reason, which is why a capture shows the wrong time unless
`timezoneId: 'America/Chicago'` is passed to `newPage`. See #1423.

**Take the latest version that is at least 7 days old, not simply the latest.** Most supply-chain attacks on npm are
poisoned new releases that stay on the registry for hours or days before anyone notices, and this repository installs about
1,600 packages. So an upgrade, ours or Dependabot's, waits until a release is a week old: pin with `~` or an exact version
to stay below a newer release that is not, and say so in the pull request. Dependabot's `cooldown` in `.github/dependabot.yml`
applies the same 7 days to every version update, so each pull request it opens can be merged once green (#2333). **A security fix is the exception**:
take it at once, and record why. See #2292 and #2333.

**After a dependency change, prove the lock file with a clean `npm ci` before pushing.** CI installs
with `npm ci`, which installs only what `package-lock.json` records and refuses when it disagrees
with `package.json`. A local `npm install` quietly adds what is missing to `node_modules` without
writing it to the lock, so every local check passes and CI fails before running anything. #1345 did
exactly that: a full local verify passed, then four checks failed on `Missing: @types/dragula from
lock file`, a peer of the upgraded `ng2-dragula`. Sync the lock with
`npm install --package-lock-only --ignore-scripts` and commit it. `scripts/check-in-volume.sh` then
proves it: whenever the committed `package.json` or `package-lock.json` changes, it runs `npm ci` from
those files alone, as CI does. See #1347.

**A dependency with an install script must be reviewed into `allowScripts` first.** `.npmrc` sets
`strict-allow-scripts`, so `npm ci` refuses a package whose `preinstall`, `install` or `postinstall` script is not
listed in `package.json`'s `allowScripts` (`ESTRICTALLOWSCRIPTS`), and `lint.yml` checks the lock for the same.
Read the script, then `npm install-scripts approve --no-allow-scripts-pin <name>` or `deny <name>`:
[`tools/security-findings/README.md`](tools/security-findings/README.md#install-scripts-and-registry-signatures)
(#2293).

**Regenerating a conflicted lock undoes lock-only updates, and every check still passes.** When
`package-lock.json` conflicts in a merge, `npm install --package-lock-only` rebuilds it from `package.json`
and keeps whatever versions are already locked. Anything a branch updated only in the lock (`npm update`,
`npm audit fix`) goes back to the other side's version. On 23 October that undid half of PR 2125: `axios`,
`jws`, `koa`, `node-forge` and the critical `websocket-driver` all went back to the morning's versions, and
the full check and CI both passed, because nothing was broken, only not updated (#2112). So after
regenerating a lock, run the branch's lock-only update again (for example `npm audit fix --package-lock-only`)
and compare the versions it was meant to change, or `npm audit --package-lock-only`, against the branch's
own last commit before pushing.

**Dependabot opens weekly grouped pull requests into `development`** (`.github/dependabot.yml`, Mondays at
6 AM Central: one per family for npm, one for the API images, one for Actions; #2138). Each is a dependency
change like any other: file its issue, run the full check with a clean `npm ci`, and follow the lock rules
above. **A major-version pull request is the maintainer's decision**, not something merged on a green check
alone.

**How a Dependabot pull request is handled** (the maintainer, 23 October 2026, #2138):

1. **Its issue first.** Dependabot's body has no `Closes #N`, so the linked-issue check fails until it has one. File
   an issue for it (Task, `dependencies`, Priority **Low** unless it is a major), set the fields as for any issue, and
   **start the issue's body with `Tracks PR #<number>`**: the check accepts that for a Dependabot pull request, and it
   survives Dependabot's rebases, which rewrite the pull request's body. Also put `Closes #<issue>` at the top of the
   pull request's body, so the issue closes on merge; if a rebase has removed it by then, close the issue by hand
   after the merge.
2. **Checked by a listener** (the lab), like any dependency change: the full check with a clean `npm ci`, the lock diff
   against `development` (only the named packages and their own dependencies may move), and for an image or tool bump,
   the thing actually run (an image started, the smoke suite on the new Playwright). The result goes on the pull request.
   **The report includes Socket's verdict**: its `Pull Request Alerts` check and its comment, or that it posted none. The
   security director brings the maintainer any malware or High finding and nothing else, so nobody reads Socket on every
   pull request.
3. **A major is brought to the maintainer** with a recommendation, never merged on a green check. Node majors and Nx
   majors are held back in `dependabot.yml` until each is done as its own change.

**Socket is the one required check on `development`** (#2334, #3728). It reads every pull request that changes a lock
and comments only when one adds a new risk; its policy blocks only known malware, so ordinary work is never held. A
merge it refuses is a malware finding: stop, and bring it to the maintainer. **Installing an app is not the same as
setting it up**: Socket was installed on 24 November 2026 and produced nothing for two days, because the link on
Socket's own side was never finished. Count a new app as working only once its first check or comment has appeared.

Never push to a Dependabot branch: it lives on `TamuGeoInnovation` and Dependabot rewrites it. A fix it needs (for
example the READMEs that hard-code a Playwright image version) is its own small pull request.

**Before writing anything that reads people's data, find the answer that already exists.** This covers Auth0, the GIS
Day database, Entra and the TAMU directory. The operations repository (kubernetes-config, private) keeps the scripts, and
its `6. GIS Day/README.md` opens with **Questions already answered**: each question about people, with its source, script
and page. For example:

- a NetID or UIN is in Entra (`ENTRA.md`);
- a student's major is in the TAMU directory, not Entra (`TAMU-DIRECTORY.md`);
- `tamu-majors.csv` says which department offers a major;
- `class-attendance.ps1` writes the Canvas attendance files.

Read that table and those two pages first. Search by the data you need (`major`, `uin`, `department`), not only by the
tool's name, in that repository, in the AGOL cleanup project (`danielgoldbergtamu/TAMU-AGOL-Cleanup`, whose Entra and
directory clients the GIS Day scripts import) and here. Reuse what is there, and add a row for any question you answer
newly.

On 30 November 2026 a session rebuilt an Entra lookup and spent an afternoon rediscovering where a student's major comes
from. It had been answered on 14 November, but was written down only under a script's name (#4025).

**Ask the service before you change a definition or a popup template.** Four faults in one week looked
like a one-word field rename and not one of them was: [#657](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/657) (both services return their lots with
no geometry, so no popup can open - [#2520](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2520)), [#1961](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1961) (the field was right and filled 116
of 116; the component had been unused since #418), [#2500](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2500) (the **portal item's** renderers keyed
on fields the republished service lacks) and [#2510](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2510) (the layer declares an `objectIdField` it does
not have, so every query returns 500).

**A difference you find between the two servers goes in the register, with its kind.**
[`docs/gis-service-differences.md`](docs/gis-service-differences.md) is the page somebody can hand to the
GIS team; `scripts/check-gis-differences.mjs` fails when a service is in
`READ_FROM_PRODUCTION_ON_DEVELOPMENT` and missing from it. The kind matters more than the row: of the 32
differences recorded there, **15 are the GIS team's and 17 are not** - a dozen are "not published on
development", which is a request, four are retired events that only look like faults in the source, and one is
our own code naming fields the server no longer uses.
Every one had been written down as a workaround so a map would draw, and none of them had been reported.

In two of the four, making the obvious change would have **looked like a fix and changed nothing a visitor
sees** - which is worse than leaving the bug, because the issue gets closed. So: query the service, check
the field exists and how many records carry it, and check the component you are editing is the one the
layer actually draws. **If the field is missing or empty, that is a data fault for the GIS team**: file it,
and do not rename to a field that is also empty.

**A revert made to stop an incident names the change it suspects, by number, and says why.**
[#2536](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2536) is [#2477](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2477) come back, on production, a week after it was fixed: [PR 2486](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2486)
reverted "the two basemap layer changes" while the map was going blank, and **the one that blanked the map
was the other one** - the sprite override. The gallery fix was innocent and went out with it, and nothing
noticed for a week because no test switched basemaps and switched back.

Deleting the sprite override permanently was right; losing the gallery fix was not. If two changes are
backed out together, **say which one is suspected and that the other is going for safety**, so somebody can
put the innocent one back once the incident is over. A revert that bundles them silently costs the fix and
the knowledge that you ever had it.

**Files are LF, and `.gitattributes` will not fix a mistake for you.** It sets `* -text`, which
turns git's end-of-line normalization off for every file: git stores the bytes it is given, and
`core.autocrlf` has no effect however a machine is configured. Endings are per-file and permanent
until someone changes them deliberately.

Every text file is LF except two, which stay CRLF: `libs/assets/batch/startup.bat`, because Windows
batch files can mishandle `goto` and labels with LF endings, and `apps/aggiemap-angular/src/events.ics`,
because an iCalendar file's lines end in CRLF by definition and a strict calendar client refuses LF.
The second is written by its spec, never by hand (#4107).

So if you edit with a script, write LF explicitly. A script that writes CRLF turns a ten-line
change into a thousand-line diff and the real change becomes impossible to review. Check before
committing by comparing `git diff --stat` with `git diff --stat --ignore-all-space`; if they
disagree wildly you have rewritten endings, and should normalize before going further. The counts
are `git ls-files --eol | awk '{print $1}' | sort | uniq -c`.

## Fix the bug. Propose everything else

**A bug is a thing to fix. Fix what the issue describes; that needs no permission.**

Everything beyond that - measuring it, surveying for related faults, characterising a flaky one, a new check, a
refactor, a docs page, widening the fix to a neighbouring file - **is proposed, not started.**

**File the issue first, and put the whole context in it**: what you found, how you found it, what you would do,
what it would cost, and what you ruled out. The issue is the report, so nothing has to be rediscovered from a
chat or a mailbox report that scrolls away.

**Then the proposal is one or two lines and the issue number.** Not a summary of the issue - the issue is there
to be read. A proposal that runs to paragraphs is itself unasked work.

If the bug cannot be fixed as written, say so in one line and put the alternative in the issue. Do not redefine
it and get going.

**It is a gate, not a ban.** The maintainer still wants the investigative work; he wants to see it before it
spends anything. His words, 30 November 2026: *"I still want you to do these things, just not take them up on my
own without me looking at them first"*, and *"the proposal to me should be one or two lines, the issue saved in
the repo should be the report so that we do not need to rediscover the full context."*

What it would have stopped that day: two `documentation` issues taken up while bugs were open; a fix for three
maps widened to eight files plus two renames that had no fault in them; and a batch that sent a listener four
hours to measure two bugs and argue a check's shape, which came back with no fix, no check and no pull request.
**It binds a director hardest**, because a batch is how unasked work reaches a machine; `DIRECTOR.md` in the
private work mailbox says the same for the machines (#4065).

[#4062](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4062) is the neighbouring
correction, about the reuse rule being for building rather than for auditing; this one is about who decides that
work beyond the stated fix happens at all.

## Fixing a bug quickly

A bug the team finds should go from cause found to pull request in about fifteen minutes. On 4 October
a one-line fix (#1379) was forecast at 45, and none of that was the fix: a dev server started from
cold, twice, on a stale install; two upgrades sharing the machine; and a full affected build that CI
then ran again. These rules hold on every machine (#1381).

**Keep a dev server's install current, and the dev server running.** The dev server (`aggiemap-dev`)
bind-mounts the source, so edits on Windows reach it, but its `node_modules` lives in the Docker volume
`tamu-js-dev-nm`, installed inside the container. Install it once, and again whenever
`package-lock.json` changes:

```bash
MSYS_NO_PATHCONV=1 docker run --rm -m 16g -v "C:/TAMU/wt-<n>:/w" -v tamu-js-dev-nm:/w/node_modules -w /w node:24.22.3 npm ci --no-audit --no-fund
MSYS_NO_PATHCONV=1 docker run -d --name aggiemap-dev -m 8g -p 4200:4200 -v "C:/TAMU/wt-<n>:/w" -v tamu-js-dev-nm:/w/node_modules -w /w -e NX_DAEMON=false -e UV_THREADPOOL_SIZE=64 -e NX_WORKSPACE_DATA_DIRECTORY=/tmp/nx-workspace-data node:24.22.3 sh -c "node node_modules/nx/dist/bin/nx.js serve aggiemap-angular --host 0.0.0.0 --port 4200 --poll=2000"
```

**`UV_THREADPOOL_SIZE` and `NX_WORKSPACE_DATA_DIRECTORY` are not optional here.** `--poll=2000` keeps Node's
four default file-system threads busy polling the bind mount, and Vite's dependency optimizer waits behind
them for good: the server answers on 4200, the log stops at `[optimizer] bundling dependencies...`, and the
page stays blank, with no error anywhere (#1955). And Nx's task records belong inside the container, because
`docker rm -f` kills Nx mid-task and a record left in the checkout's `.nx/workspace-data` makes the next start
print `Waiting for aggiemap-angular:serve in another nx process` and never continue (#1626). Both were already
documented for the GIS Day dev server and missing from this one, which is the command most likely to be copied
(#2009).

**That same hang has a second cause, and it is the cheaper one to check first: a stale Vite optimizer cache
in the volume.** `node_modules/.vite` holds the optimizer's metadata and `node_modules/.vite-temp` is the
directory it renames into place while writing a new one, so a leftover `.vite-temp` means an optimizer run
was killed mid-write - which is exactly what `docker rm -f aggiemap-dev` does. The next start then stops at
`[optimizer] bundling dependencies...` with `UV_THREADPOOL_SIZE=64` already set, which reads as the thread-pool
problem above and is not. **One volume serves every checkout, so one dev server killed in one worktree breaks
the next start in all of them.** Clear it and start again, unchanged:

```bash
MSYS_NO_PATHCONV=1 docker run --rm -v tamu-js-dev-nm:/nm node:24.22.3 sh -c "rm -rf /nm/.vite /nm/.vite-temp"
```

On 3 November the documented command then worked exactly as written, `--poll=2000` included. On 30 October a
second machine met the same hang and dropped `--poll` instead, which starts the server and leaves the stale
cache in the volume for whoever mounts it next. **`docker stop` is not a way out of this**: Nx's serve does
not exit inside the default ten-second grace, so stop kills it too - measured on 5 November, `docker stop
aggiemap-dev` on a container up 42 hours exited `137`. Clear the cache whenever the container did not shut
itself down, which in practice is every time. See #2650.

One volume serves whichever checkout is mounted, so it must match that checkout's lock. Check before
trusting it: `node_modules/@angular/core/package.json` must show the version the checkout uses. On 4
October an install two upgrades behind made Nx fail with a misleading error. The dev server recompiles
on save, so after the first compile, a fix reaches the browser in under a minute.

**Do not set `NX_NO_CLOUD=true`.** With Nx 19 and an `nxCloudId` in `nx.json`, every command fails
with `Could not find any runner configurations in nx.json`.

**A bug fix pre-empts upgrades.** Long-running upgrade or verification containers are paused while a
bug fix runs, and resumed when its pull request is open:

```bash
docker pause <container>...
docker unpause <container>...
```

A paused container loses nothing; it only stops competing for the CPU.

**The pre-push check for a bug fix covers only the projects it edits:**

```bash
scripts/check-in-volume.sh <branch> <each project the fix edits>,<the app the bug is in>
```

The comma-separated list runs `lint,test,build` on those projects only (a library without a `build`
target just skips it), in the same volume as the full check. Not `affected`: a fix in a shared library
makes nearly everything affected. #1379 edited `libs/maps/esri`, and `affected -t lint,test` meant 52
projects and over 25 minutes; the two projects it edited took about 5.

CI runs the full `affected -t lint,test,build` on every pull request anyway, so running it locally as
well doubled the wait without adding a check. What CI alone catches - another app's bundle budget, as
on 30 September - is caught before merging, while the run is watched. Anything that is not a bug fix
(an upgrade, a dependency change, a shared-library refactor) still runs the full check before pushing.

**Owners and maintainers open pull requests ready for review. Everyone else opens a draft** and marks
it ready once the GitHub Actions checks are green. The draft exists so nobody is asked to look at a contribution that has not
passed yet; a maintainer opening their own pull request is already the person watching the run and
merging it, so it only makes the list harder to read - eight in one batch on 6 October all showed as
works in progress and each had to be converted by hand (#1494).

**A draft cannot be merged until it is marked ready, and marking it ready starts a build.** The GitHub
Actions workflows run on drafts and do not run again on conversion: none lists `ready_for_review` in
its `types:`, and `main.yml` runs on `[opened, synchronize, reopened]`. The required Azure Pipelines
check `Monorepo` does not run on a draft at all. It starts when the pull request is marked ready, so a
draft whose Actions are all green still waits a full Azure run after it is converted. On 15 October,
five pull requests had review fixes pushed to them while still drafts, showed green, and each waited
for Azure once converted.

So a draft that is meant to merge is marked ready as soon as its last commit is pushed, not after its
checks pass, including by anyone pushing to someone else's draft. Opening ready costs nothing extra.

The rest is unchanged: the issue first, a regression test proven red against the unfixed code, then
green, before and after screenshots, and a row in the release notes.

## Checking a deployed environment

Nothing in the pull request checks notices when a map breaks *without* a release — the maps draw from
hosted GIS services, so a layer can stop working with no commit and no build. Two tools cover that,
each with its own README:

- **[`test/smoke/aggiemap`](test/smoke/aggiemap/README.md)** loads every map in a deployed
  environment and verifies each layer resolves and returns data. Runs daily against dev and
  production, and on demand.
- **[`tools/builder-inventory`](tools/builder-inventory/README.md)** covers the maps that
  cannot be reached by URL, because they require choices in a builder first. It records where every
  combination lands, including a shareable link that reaches each destination directly.

Both need the map probe (`window.__tamuGiscMapProbe`) in the deployed build. If layer data comes back
empty, the environment is running something older.

- **[`tools/visual-baselines`](tools/visual-baselines/README.md)** photographs every map in an
  environment (and, with `--app gisday`, every public GIS Day page), keyed by release tag, so a change that moves the symbology of every map at once can be
  reviewed instead of guessed at. **A set is captured after a release reaches an environment**, as
  step 8 of [the release sequence](docs/releases/README.md#8-capture-the-baseline-images) — a "before"
  only exists if somebody took it while it was still true. Baselines live outside the repository, are
  per machine, and gate nothing.

[`docs/testing.md`](docs/testing.md) describes all of the testing for readers outside the team, with
dated counts; a check fails if a smoke spec is missing from it.

**Add your spec's row to that page and leave its numbers alone, the Total included.** The check reads
only the spec file names, never the counts, and the counts are a measurement refreshed at each release
from a watched run - not a tally kept by hand. On 20 October three pull requests each conflicted on that
one Total line and nothing else, while the file carried three different totals at once (#2002).

### What "run the tests" means

Map the request to one of these. Only the environment named decides which; if none is named and it
is unclear, ask.

| The user says | Run |
| --- | --- |
| "smoke test dev", "test the dev release", "run the quick tests" | `test/smoke/aggiemap/run-local.sh development quick`, from this machine: the core plus what changed since the last `dev-*` tag |
| "clear this for production", "run the release tests", "run the test suite on dev" | `test/smoke/aggiemap/run-local.sh development release`: every map once |
| "run everything", "run the full suite" | `test/smoke/aggiemap/run-local.sh development full`. Normally only the nightly GitHub run does this |
| "... on prod", "... on production" | The same tier with `production` in place of `development`. After a production deploy, `release` |
| "... on both" | Both of the above, one after the other |
| "run that one test", "prove the check fails", "run legend.spec.ts on dev" | `test/smoke/aggiemap/run-local.sh development one <spec file or part of a test's name>`: just that spec or test, on any environment. This is how a smoke check is proven red before a fix |
| "... and stop at the first failure", "fail fast" | The same command with `-x` at the end: it stops at the first test that fails after its retries. Without it, a run continues through every test, which is the default |
| "... locally", "... against my dev server" | `test/smoke/aggiemap/run-local.sh local`, with the dev server running in the `aggiemap-dev` container |
| "... locally as production", "check the production gating" | `test/smoke/aggiemap/run-local.sh local-production`: the same dev server at `127.0.0.1`, which is not a dev host, so development-only features are hidden as on production |
| "... on GitHub", "run the smoke workflow" | `gh workflow run aggiemap-smoke.yml -f environment=development` (or `production`, `both`), then `gh run watch` |
| "run the tests", "run the unit tests" (no environment) | `nx test` for the affected projects, in Docker as in CLAUDE_SETUP.md |

**Three tiers, and the smallest one that answers the question** (#1717). The suite's
[README](test/smoke/aggiemap/README.md#the-three-tiers) defines them, with when each is run and when it
must not be:

- **quick** clears a build on dev for its `dev-*` tag. Six to ten minutes. Never used to clear
  production, and it cannot find a map that broke without a release.
- **release** clears the one build that is going to production. About thirty minutes. Not run on
  every dev build.
- **full** is the nightly GitHub run on both environments. Nobody waits on it and it clears nothing.

**A passing release run clears the `dev-*` tag as well, so the quick tier is not run afterwards** (#4100).
Release runs **every** spec, where quick runs a core plus the specs for what changed, and the two check the
same framing routes - `run-local.sh` defaults `AGGIEMAP_SMOKE_FRAMING` to `release` for both, and only the full
tier sets `full`. So release’s set is a strict superset of quick’s. Quick also needs a base tag to work out
its scope, which release does not.

**The reverse is false**: a passing quick run does not clear a build for production, and cannot find a map
that broke without a release, because it only loads what changed. Quick is still the tier for every dev
build - six to ten minutes against thirty is the whole reason it exists (#1717). What is settled is only
that nothing is served by running it on a build a release run has already passed.

Before a quick run, **say what it will run**: it prints its set, and the files it could not map to a
test, before the first test starts. If the request does not say which tier and it is not obvious from
the table, ask; do not default to a bigger one.

**Local runs are the default.** `run-local.sh` runs the suite in the Playwright container on this
machine with the same settings as the scheduled workflow, because both read
`test/smoke/aggiemap/environments.json`: each environment's address, expected Google Analytics id and
the layers it is allowed to fail (the dev GIS server does not serve several). Change expectations
there, never in a hand-written `docker run`. The first local run downloads the Playwright image,
about 2 GB.

Report per environment what failed and why, not only pass or fail. Only a GitHub run opens or closes a
health issue; a failing workflow run opens one per environment, manual runs included, and it closes
itself when a later run passes. Say so when reporting a failure, so nobody opens a duplicate.

## Before changing code

**Nothing without a production service is visible on production unless explicitly allowed.** A
layer, basemap or service published only on dev is gated with `TestingService` (`isTesting`), as the basemap
gallery's dated campus basemaps are (`aggiemapGalleryBasemaps`). Add it to `DEVELOPMENT_ONLY_SERVICES` in
`test/smoke/aggiemap/development-only.ts`, with the pages that request it, so the smoke suite fails
if production ever requests it.
The maintainer decides when it moves to production. See #1229. When a section moves, it goes from
`DEVELOPMENT_ONLY_SECTIONS` to `SECTIONS_ON_EVERY_ENVIRONMENT` in the same file, as bus routes did on 9 November 2026
(#2789): taking it out of the first list alone only stops checking it.

**Which gate: a thing that reads a service is left out of the build; structure is gated at run time** (#2753).
Layer sources and search sources go in `DEVELOPMENT_ONLY_LAYER_SOURCES`, and a map in `developmentOnly`, so a
production build does not contain them. Routes, tabs, tiles, listings and controls are gated with `TestingService`
(`developmentOnly` on a listing, `DevelopmentOnlyMapGuard` on a route), so `?as=production` keeps working.
`discover.visible: false` is not a gate: it keeps a map out of the listings on every environment (#1704).
`development-only-gates.spec.ts` in `aggiemap-ngx-discover` fails when that and the smoke suite's lists disagree: a
thing kept off production that no list checks, a service the suite watches that nothing gates, or a map listed on
development and not on production that no check opens. A gate inside a template
cannot be listed, so a service gated that way says where in `runTimeGate`, and only the smoke run proves it.

**Reuse before building; build to be reused.** No one-offs: not components, not services, not
utilities, not styles, not test helpers. This is the maintainer's standing rule for every change, by
anyone.

**It applies while you are building or changing something, and not otherwise** (the maintainer, 30 November 2026).
When a bug fix, a feature or a change needs a piece, look for one that already exists and extend it. It is **not** a
brief to go looking for duplication in code the change in front of you does not touch. His words: *"I was referring
re-use rather than rebuild to when we were building new things, not that you should do an analysis of existing code to
recommend changes on your own that I did not ask for."*

**So a consolidation nobody asked for is not work to pick up.** Noticing duplication while reading code is worth a
line in a report; opening an issue and a pull request for it is his call, and the pass over the whole codebase is his
own run. In November this rule was read the other way and 30 `refactor(` commits merged across 414 files, 29 of them
from an audit whose findings nobody had asked to have fixed.
[#4059](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4059) holds that set for his
review, and the findings not acted on are marked there - **read it before proposing a consolidation**, so nothing
already discovered is discovered again (#4062).

- **Look first, and say where you looked.** Components: `libs/ui-kits/ngx/**`. Services, pipes and
  helpers: `libs/common/**`. Map features: `libs/maps/feature/**`. Styles: `libs/sass/` and the app's
  global `styles.scss`. Smoke-suite helpers: the shared modules in `test/smoke/aggiemap/`. **Behaviour
  shared by more than one event map: `libs/ts/events/ngx/src/lib/definitions/common.definitions.ts`,
  or the event's own `EventConfiguration` where it is a property of the event.** There is a
  shared copy-field component, a shared `.button` with variants, spacing utilities and a flexbox
  mixin set. Purpose-built CSS is unwanted.
- **Extend what exists rather than copy it.** If a shared piece nearly fits, add the input, option
  or variant it lacks. A second near-identical component is a future bug fixed in one copy only.
- **Change a shared piece behind its existing interface** where you can, so its callers do not have to
  change. #1220 replaced the date-time picker's internals and left every caller as it was.
- **When nothing exists, put the new piece where the next caller will find it**, in the shared
  library for its kind and exported from its index, not inside the feature that first needed it.
- **Follow the patterns already in the repository**: how definitions declare things (for example,
  the per-choice `mapView` used by the event maps), how modules are wired, how tests are written.
  A new way of doing something the repository already does needs a reason in the pull request.
- **Map definitions are data, not code. Never consolidate them.** Each map's definition declares every field it
  has, with its own values, and depends on **no other map** and on **no function that holds values**.
  **Repetition between definitions is the intended form, not a defect**: these files are the field superset a
  UI-based map builder will be generated from, so a field that is not written down in a map's own file is a field
  the builder cannot offer.
  - **This overrides "Reuse before building" inside `libs/ts/events/ngx/src/lib/definitions/`.** Do not propose a
    factory, a generator, a shared base or a helper that supplies values there - not as a bug fix, not as a
    tidy-up, not when a new map is added, and not when asked to reduce duplication. A shared **template** here
    means a shape every file conforms to, not code they call.
  - **A behaviour genuinely common to several maps becomes a declared field** that each map sets for itself.
    Game-day refresh really was written three times - `lotsNative()` in football's definitions, a separate
    `gameDayNative()` in men's basketball - and #2581 making it one switch on `EventConfiguration` was the
    right fix, because a field is something each map states for itself. What #2587 then generalised from it,
    that definition files should be folded together, is what this replaces, and #2591's sweep is closed
    ([#4059](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4059)).
  - **Why a never rather than a preference**: the plan is a database-backed definition of every map in All Maps,
    edited through a web UI. Consolidating definitions makes the field superset unknowable, and the maps already
    folded together are being unwound ([#4067](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4067), with #4069, #4070 and #4071 per family).
    The maintainer, 30 November 2026: *"each map's definition needs to be standalone and not share code with any
    other... If we make some of these share code, we cannot determine the superset of fields that we need to
    include in the UI."*
- **The tell: two pieces of code that would both need changing to fix one bug.** That is the fault,
  and it is worth looking for directly - more than any filename or folder pattern. If you are about
  to write a small helper at the top of a definition file, search the other definition files for one
  doing the same job under a different name.

**A layer's symbology, title and order come from its service.** Overriding any of them in a
definition is a deliberate act that needs a reason written beside it:
[`docs/map-layers.md`](docs/map-layers.md) says how each one works, when an override is right, and
what to record. A hard-coded symbol with no comment is indistinguishable from an oversight, and that
is how 95 of them accumulated (#1028, #1508).

**Shared component styles are imported by the component, not the app.** Only
globally-applied widget styles belong in an app's `styles.scss`.

**Do not commit generator scaffold specs.** An empty `TestBed.configureTestingModule({})`
with a lone "should be created" breaks as soon as the class gains a dependency. The Angular
generators are configured with `skipTests`.

**Deleting code we expect back parks it, in the same pull request as the deletion.** An annotated `parked/*` tag on the
last commit that still has it, a row in [`docs/parked-code.md`](docs/parked-code.md), and an issue labelled `parked`
naming the condition for its return. `scripts/check-parked-code.mjs` fails when those three disagree, so none can go
stale; `git tag -l "parked/*"` lists them. **Merge the row, then tag immediately**: the commit you want is the merge
commit's first parent, `git tag -a parked/<name> "$(git rev-parse <merge>^)"`. The rule used to be the other way round
and was wrong twice over (#3717) — the commit was never hard to find, and because tags are global while a row is not,
tagging first left a `parked/*` tag with no row for a whole pull-request cycle, failing lint on **every branch in the
repository** for 33 minutes on its second use. The check now warns instead of failing while a disagreement is under a
day old, so neither order can break everyone's branch mid-park; past a day it fails, which is the point of it.

The code stays out of the repository on purpose: code nothing calls cannot stay healthy, and
the usual reason for parking it is that it calls a retired service, which is a trap for the next reader. What the tag
preserves is the working out, not code to paste back. See #3704, which parked the bus timetable.

**Dead code is not a park, and neither is a question for the maintainer.** A **feature** that might come back is
parked, as above. **Actual dead code** — a stub never implemented, a helper nothing uses, an unreachable branch, a
duplicate of something shared — is deleted outright, with no tag and no row, and recorded in #1899. When it is unclear
which it is, park it: parking is cheap and losing a feature is not. Code whose use cannot be determined, such as a
public API or something read by name, is left alone and noted.

**#1899 is the running list, and has been since October.** A find you are not acting on now goes there as a row and
nothing else: not its own issue, not a pull request, not a decision for anybody. It is worked as its own sitting.
None of this is urgent — code nothing calls is not a fault and nothing is broken for anybody. **A bug still gets an
issue, always** (#1056): the narrowing is for dead code only.

On 26 November 2026 four dead-code finds in one evening each reached the maintainer as a decision, and a second
collection issue was filed beside #1899 without anyone noticing it existed. His words: *"I am trying to get the issues
down to zero and you keep making new things at every turn."* See #3835.

**Every bug gets a test.** Nothing else here requires one, so a bug could be fixed, and every rule
followed, with nothing to stop it coming back.

- **When a bug is filed**, an automated check catches it by then. If it cannot be fixed yet, the check
  still runs and lists it as a known failure tied to the issue (`allowedServiceFailures`,
  `allowedSearchSourceFailures` and the like in `test/smoke/aggiemap/environments.json`), so it stays
  visible and its fix is noticed.
- **When it is fixed**, the pull request includes the test that failed on the unfixed code, and
  removes its known-failure entry where the fix now runs. If a bug genuinely cannot be tested
  automatically, the pull request says why.

**Prove a regression test fails first.** Run it against the unmodified code and confirm it
fails for the expected reason before applying the fix.

**A check must ask what the app actually does.** "Does the service answer?" passed a query asking for
renamed fields (#1166) and, on dev, a bike racks address that pointed at bike lanes (#1122). Check the
layer is the right one, has the fields the app uses, and answers the app's own query. See #1167.

## Release notes

**A pull request with a user-visible result adds **one file** to
[`docs/releases/unreleased/`](docs/releases/unreleased/README.md), in the same pull request**, named
`<issue>-<slug>.md`. It holds that change's entry, with before/after screenshots linked from
`docs/screenshots/<slug>/` (`../screenshots/<slug>/<file>.png`, relative to `docs/releases/`, because
that is where the collated file lands), and its row for *What to test on dev* in the front matter.
Never write the notes afterwards in a separate pull request: on 28 September that left the notes
without images when the pull request merged, and meant going back for them after the release reached
production (#1132).

**CI checks this** (`require-release-notes.yml`, #1264): a pull request that changes what the screenshots
check counts as user-visible fails *Has a release-notes entry* until it adds a file there, or carries the
`no-visible-change` label. The same job runs `collate-release-notes.mjs --check` on every entry.

**One file each, rather than editing `unreleased.md`, because two pull requests adding at the same
line conflict every time.** On 20 October six in one day each had to be resolved by hand, always in
the same two places, always "keep both" — and a release-notes conflict resolved at speed is how an
entry silently disappears, in the one document nobody runs. A new file cannot conflict with another
new file ([#2037](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2037)).

**The *What to test on dev* row is not optional**: a dev link and what to look for. The team works
from that table before a release goes to production, so a visible change without a row is one nobody
is asked to check. If it cannot be checked on dev, say so in the row and why. At release the rows
move into the dated notes (#1360).

**`node scripts/collate-release-notes.mjs --check`** validates every entry — the front matter, the
file name against its `issue`, and that each image path resolves. Run it before a release; a broken
image in the notes is otherwise found by a reader, after the release. `--write` gathers the entries
into `unreleased.md` as part of cutting a release, except a GIS Day entry (`app: gisday` in its front
matter), which goes into `gisday-unreleased.md`; `--check` fails an entry that links a GIS Day site
without saying so (#2835). `bash scripts/collate-release-notes.test.sh` tests it.

`docs/releases/unreleased.md` still holds everything written before this, and is left alone: the
collation adds to it rather than replacing it.

**The release notes merge before production, not after.** They describe what a release contains and
what cleared it; they do not assert that it is deployed. The `prod-*` tag records that, which is a
fact rather than a claim someone has to remember to make true. Writing them after the deploy left the
file most likely to be shared outside the team wrong until someone got to it (#1094, #1132, #1144).

**The order is one sequence, in [docs/releases/README.md](docs/releases/README.md):** build and deploy
to dev, run the full suite, tag dev only if it passed, merge the notes, deploy production, tag
production, check production. Follow it rather than reconstructing it; it was written after doing it
by hand and getting the order wrong.

**Tag the commit each build comes from.** `scripts/tag-build.sh dev` when a build reaches dev,
`scripts/tag-build.sh prod` when it is promoted, then `git push origin <tag>`. One build serves both
environments, so the same commit carries both tags. `prod` refuses a commit with no `dev-*` tag,
which is what makes "we shipped what we tested" a fact rather than an assumption. It also refuses a
commit that already carries a `prod-*` tag, naming it, so one build is never recorded as two releases
(#1215). Tags go to `origin`. See #1145.

**Overriding either refusal needs a reason, which goes into the tag:** `--force '<why>'`, for example a
deliberate redeploy of a build already on production. The tag then says `(FORCED)` in its first line and
carries the reason and which check it went past. A forced tag used to be indistinguishable
from one that passed, so on 22 October the release record said production carried `61161ce1b` when the
tag was on `36b962a04`, and nothing in the repository contradicted it. `bash scripts/tag-build.test.sh`, from Git Bash, covers this. See #2098.

**Link every issue and pull request, with full URLs, and end each release file with a table of all
of them.** GitHub only auto-links `#1122` inside issue and pull request comments — in a file under
`docs/releases/` it is inert text, so a bare number leads nowhere for the reader these notes exist
for. `2026-09-28-2.md` named eleven and linked none (#1139).

The prose says what changed and why; the closing **What went into this release** table says what the
release carried. The second question is the one asked months later, when tracing when a behaviour
arrived or reporting what the work produced.

The full checklist is in [docs/releases/README.md](docs/releases/README.md#cutting-a-release). See
#1094 and #1132.

## Pull requests

**Open an issue first, then the pull request, and link them.** Every change — bug fix, docs, CI, a
one-line change. Put `Closes #<issue>` in the pull request body. A CI check enforces this.

Work on this project is reported to keep it funded, and that reporting is built from issues. A pull
request with no issue behind it does not appear in the record, so the work effectively disappears
however good it was. See #1056.

File the issue as soon as the work is identified, including work noticed while doing something else —
that is the case most likely to be skipped.

**An issue closes when its work merges to `development`, not when a release carries it to production.**
`Closes #<issue>` in the pull request body does that by itself, which is the rule above; this is why that
is right rather than something to work around. The maintainer's words, 13 November 2026: *"We close things
in development, not in prod."*

It comes up whenever an issue is written as a request for production — #2864 was "Micromobility Map for
Prod", and when it merged, its production address still redirected to the main map. Holding such an issue
open until the deploy leaves the project board and the funding record lagging the work by however long a
release takes, and the question gets decided differently each time it is asked.

**What a deployment is tracked by instead:** the `dev-*` and `prod-*` tags record which commit reached
which environment (#1145), and the release notes say what a release contains. An issue answers whether the
work is done; a tag answers where it is. So a closing comment is the place to say what is true for a
reader — merged, on dev, not yet on production, and the address that will start working when it is.

**Fill in every field on the issue and the pull request, not only the title and body.** A field left
empty drops the work out of the project board and the funding record just as surely as a missing
issue does. Where a value is not known and not covered below (Priority is covered: estimate it), **ask the user before filing**; never
leave a field empty silently. Say in your reply which values you chose. See #1112.

| Issue field | Value |
| --- | --- |
| Assignee | `danielgoldbergtamu`, unless the user names someone else |
| Type | Choose: **Bug** (worked, now broken or wrong), **Feature** (new capability), **Task** (docs, CI, tests, cleanup, investigation) |
| Labels | Matching existing labels, e.g. `bug`, `documentation` |
| Priority (organization issue field) | **Set it from your best estimate, and do not ask** (the maintainer, 25 November 2026): Urgent (production broken now), High (blocks other work, or a visible fault), Medium (a real fault, or a step of planned work), Low (tidying, nice to have). Say which you chose and why; he corrects any he disagrees with |
| Project | AggieMap work: **Texas A&M Aggiemap**. GIS Day work: **GIS Day Angular + NestJS**. Repo-wide process, docs or CI: **both**. If unclear, ask |
| Project Status | **Todo** when filed; **In Progress** when work starts |

| Pull request field | Value |
| --- | --- |
| Development | `Closes #<issue>` in the body |
| Assignee | `danielgoldbergtamu` |
| Labels | Copy the linked issue's labels |
| Project | The same project(s) as the issue, Status **Pending Approval** (GIS Day Angular + NestJS has no such status; use **In Progress** there) |
| Reviewers | None: pull requests are opened under the maintainer's account, and he is the only one who can merge |

Both projects' built-in workflows move an item to **Done** when it is closed or its pull request is
merged, so nothing needs updating after the merge.

**Check a pull request's state at the moment you hand over its merge command, every time.** The maintainer
merges; a session gives him `gh pr merge` commands. Give one only for a pull request that, checked right
then, is open, has no conflict and has every check green:

```bash
gh pr view <n> -R <owner>/<repo> --json state,mergeStateStatus
gh pr checks <n> -R <owner>/<repo>
```

Never repeat a merge command from an earlier reply without checking again, in this repository or any other
(kubernetes-config's pull requests included). A pull request still running CI is reported as not ready,
with what it waits on, not handed over to be tried. On 24 November 2026 a session gave the maintainer merge
commands for kubernetes-config PRs 167 and 168 three times over the evening, carried forward from a reading
taken before he merged them at 3:51 PM, and he had to say they were already merged.

**Every merge command carries `--delete-branch`:** `gh pr merge <n> -R <owner>/<repo> --squash --delete-branch`.
Our pull requests come from the fork, and GitHub's "automatically delete head branches" only deletes
branches in the repository merged into, so without the flag nothing ever removes a merged branch. On
26 November 2026 the maintainer's fork held 625 branches, 593 of them finished; they were deleted and the
unmerged ones recorded on #3705 (#3706).

**One branch per pull request, so no `-pr` copies.** To keep a drafted `.pr-body.md` out of
`development`, remove it in a commit on the same branch (`git rm .pr-body.md`) and open the pull request
from that branch. Copying the branch to `<branch>-pr` and opening from the copy left the original behind:
97 of the 593 above (#3706).

**Only the issue being fixed may follow a closing keyword.** GitHub treats `close`, `closes`, `fix`,
`fixes`, `resolve` and `resolves` followed by `#N` *anywhere* in the body as "close #N on merge", so a
sentence like "the next smoke run should close #1096" would close #1096 too. Reword such sentences,
then check with `gh pr view <n> --json closingIssuesReferences`.

**`pre-pr-check.sh` now fails a body that closes more than one issue**, printing each, so this is checked
rather than remembered (#3910). A pull request that genuinely fixes two says so: `--closes 1439,1440`, and
the set has to match the body exactly, so a stray or mistyped number still fails instead of riding along
with the ones you meant. It was the harmful direction nothing reached: #3703's check fails a reference to a
*closed* issue, and an extra reference to an *open* one - somebody else's live work - passed.

**That check is not reliable straight after `gh pr create`.** GitHub populates the closing reference
asynchronously, so for the first several minutes it comes back empty on a pull request whose body is
perfectly correct. An empty result means "not linked *yet*", not "not linked". Re-check a few minutes
later before concluding anything, and never close the issue by hand on the strength of one early
reading - three pull requests in one afternoon were each declared broken and each linked itself
shortly after.

`gh issue create` sets title, body, labels and assignee. The rest needs these, run after creating:

```bash
R=TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo
# Type: look up the id of Bug, Feature or Task, then set it
gh api graphql -f query='query{repository(owner:"TamuGeoInnovation",name:"Tamu.GeoInnovation.js.monorepo"){issue(number:<n>){id} issueTypes(first:10){nodes{id name}}}}'
gh api graphql -f query='mutation($i:ID!,$t:ID!){updateIssue(input:{id:$i,issueTypeId:$t}){issue{number}}}' -f i=<issue id> -f t=<type id>
# Priority: look up the field and option ids, then set it
gh api graphql -f query='{organization(login:"TamuGeoInnovation"){issueFields(first:10){nodes{... on IssueFieldSingleSelect{id name options{id name}}}}}}'
gh api graphql -f query='mutation($i:ID!,$f:ID!,$o:ID!){setIssueFieldValue(input:{issueId:$i,issueFields:[{fieldId:$f,singleSelectOptionId:$o}]}){clientMutationId}}' -f i=<issue id> -f f=<field id> -f o=<option id>
# Project and Status (project 2 = Texas A&M Aggiemap, 3 = GIS Day Angular + NestJS)
item=$(gh project item-add <project> --owner TamuGeoInnovation --url <issue or PR url> --format json --jq .id)
gh project field-list <project> --owner TamuGeoInnovation --format json   # Status field id and option ids
gh project item-edit --id "$item" --project-id <project node id> --field-id <status field id> --single-select-option-id <option id>
```

`gh project view <n> --owner TamuGeoInnovation --format json --jq .id` gives the project node id.

**Anything with a visible result carries before/after screenshots**, in the issue and the pull
request. Do not wait to be asked. A CI check enforces this; the escape hatch is the
`no-visible-change` label, which is a deliberate act and stays visible afterwards.

**A pull request with a visible result opens once its screenshots are on the branch, so CI runs once.**
On 15 November 2026 most open GIS Day pull requests were red for the same two avoidable reasons, and each
cost a second CI run: a pull request opened before its images existed fails "Has before/after images"
until they are pushed, and one stacked on another conflicts as soon as the one underneath merges. So:

- **Push the branch, take the before/after screenshots on it, merge the latest `development` in, then
  open the pull request.** When the machine that built the change cannot sign in to take them, another
  takes them on the branch first; the pull request still waits. A change with no visible result opens at
  once.
- **Stack a pull request on another only when both are needed soon.** When the one underneath merges,
  merge `development` into the one on top at once, before its screenshots are taken, so it rebuilds
  once. Read the pre-push check's result after that merge: on 15 November a clean-looking merge declared
  two functions twice and failed to compile.

The maintainer's decision (#3039). The mailbox's `DIRECTOR.md` says the same for the machines.

**Build the pull request body from [`.github/pull_request_template.md`](.github/pull_request_template.md),
with every section filled in.** `gh pr create --body-file` *replaces* the template rather than
pre-filling it, so the checklist is never rendered and nothing notices it is gone - which is exactly
how four pull requests went out in one session with no images, past a template that had asked for
them all along. Writing the body to a file is fine; writing it to a file **that was started from the
template** is the rule. See #1258.

This is not only documentation. The duplicated 150th Anniversary tile (#1055) was found *because*
before/after images were being captured: a duplicated block reads as correct in a diff, since each
copy is individually right, and is obvious the moment you look at the page.

`gh` cannot upload to GitHub's image CDN, so commit screenshots to the repository and link them by
raw URL — this repository is public, so they render and do not rot. The release notes link the same
files by relative path, so one capture serves the issue, the pull request and the notes.

**Pin image links to a commit, not a branch name and not `development`.**
`https://raw.githubusercontent.com/<owner>/<repo>/<full-sha>/<path>` renders during review and cannot
rot. A branch name 404s once the branch is deleted — which is what happened to the screenshot in
#1075 when #1076 merged — and a `development` link 404s until the change merges, which is exactly the
window where a reviewer needs to see it. Check the link resolves before posting:

```bash
curl -s -o /dev/null -w "%{http_code}" "<raw url>"
```

**Tidying the worktree is part of opening the pull request.** A worktree is about 589 MiB, and on
24 November 2026 three sessions made 28 of them in one evening and removed none. Once the pull request is
open the branch is pushed, so the folder is residue: remove it with `git worktree remove`, or sweep the
merged ones later with `bash scripts/tidy.sh --yes` (#3400).

**Delete `.pr-body.md` once the pull request is open.** It drafts the body and is deliberately never
committed to `development`, so a copy left in a worktree is uncommitted work as far as anything can tell -
and `tidy.sh` keeps a dirty worktree, merged branch or not. On 24 November 2026 that was **68 of the 69
worktrees** the sweep left on the home machine, every one a merged branch, about 40 GiB no sweep could
reclaim, all of it held by a file whose job finished the moment the pull request existed (#3432). `tidy.sh`
now removes a worktree whose *only* change is an untracked `.pr-body.md`, so this is belt and braces rather
than the only guard - but the file is yours to delete, and the sweep should not have to know about it.

**`tidy.sh` reports the `wt-*` folders git does not list as two kinds, with their total size** (#3678). It
reads git's worktree list, so a folder whose registration and `.git` are both gone is invisible to `--yes`:
on 25 November 2026 one machine held three of them, about 2.2 GB, and another seventeen. Such an *orphan* is removed only by
`bash scripts/tidy.sh --remove-orphans`, which removes nothing else and checks each folder again first. A
folder with its own `.git` is another repository's worktree or a clone, and nothing here ever removes it.

**Write every capture to `docs/screenshots/<slug>/` as soon as it is taken, not when it is needed.**
A "before" image stops being obtainable the moment the fix is on disk: recovering one means stashing
the change, waiting for a rebuild, re-capturing, then restoring — ten minutes to get back something
that was already on screen. Save it while the state exists, even if it may never be used. The same
goes for measurements taken alongside a capture; put the numbers in the commit message or the issue
rather than only in a terminal that scrolls away.


**Work from a fork. Never push branches to `TamuGeoInnovation`.** Everyone on the team, the
maintainer included, pushes branches to their own fork and opens pull requests from
`<user>:<branch>` into `TamuGeoInnovation:development`. Keep two remotes: `origin` is the main
repository, used only to pull `development`; `fork` is the user's fork, where branches are
pushed. If a checkout has no `fork` remote, ask which fork to use before pushing anything.

The exception is the cloud mailbox. The cloud session's `cloud-mailbox` and `cloud/<issue>-<topic>` branches
live on `TamuGeoInnovation`, because that is where the cloud session pushes; their pull requests still go
through a fork, opened by the desktop session (see [The cloud session](#the-cloud-session)). The work
mailbox is not an exception any more: since 24 December 2026 it is the private repository
`TamuGeoInnovation/work-mailbox`, pushed through the `mailbox` remote, and nothing pushes to this repository's
old `work-mailbox` branch (see [The work machine](#the-work-machine), #4273).

```
git remote add fork git@github.com:<user>/Tamu.GeoInnovation.js.monorepo.git
git switch -c <branch> origin/development
git push -u fork <branch>
gh pr create --repo TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo --base development --head <user>:<branch>
```

Pull request checks run without approval only for people with write access to the main
repository. For anyone with read access, even a team member, GitHub holds every run under
"workflow awaiting approval" until a maintainer approves it. Team members should have write
access.

Titles follow `type(project-name): Short description`, and a check (`pr-title.yml`, #1274) fails one that does
not: the type is `fix`, `feat`, `chore`, `ci`, `docs`, `test`, `refactor`, `perf`, `build`, `style` or `revert`, and the
project may be left out for a workspace-wide change. The squash merge makes the title the commit on `development`.
One change per pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## The cloud session

A cloud Claude session sometimes works on issues the desktop session hands it. The desktop session is
in charge: it has Docker, the local run, the servers and GitHub's GraphQL API, and it builds and checks
everything, opens the pull requests and asks the maintainer. The two sessions never talk directly; they
exchange files on the `cloud-mailbox` branch, and the maintainer relays two short phrases.

Start line, pasted into the cloud session by the maintainer:

```
Pull TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo, check out the cloud-mailbox branch, and do what cloud/TASKS.md says.
```

The rules for the cloud session:

- **Do only the issues listed in the task file, then report and stop.** Don't ask whether to do more,
  and don't offer or start other work. The desktop session decides what's next.
- **The task file and reports live on the `cloud-mailbox` branch** (`cloud/TASKS.md`,
  `cloud/reports/<yyyy-mm-dd>-batch-<letter>.md`). Commit only your report there, directly. Never merge
  `cloud-mailbox` into anything, or anything into it.
- **This repo is public.** No customer names, keys, server names or internal addresses in issues,
  commits, branches or reports. If something sensitive comes up, the report says only "a question for
  Dan; ask the desktop session".
- **File what you find, right away.** A bug, follow-up or to-do found while working becomes a GitHub
  issue the moment it comes up, with the assignee, type and labels this file's issue rules give. List
  the numbers in your report with a suggested priority. The desktop session then sets Priority (asking
  the maintainer) and the project Status, which need the GraphQL API the cloud can't use.
- **Nothing else on GitHub:** no comments, PRs or merges.
- **Branches:** one per issue, `cloud/<issue>-<topic>` from the latest `development`, pushed to this
  repository, with a `.pr-body.md` draft as the last commit. Don't merge `development` into it; the
  desktop session does that when it opens the PR.
- **Commit messages:** no `Claude-Session:` line or other link to the session; end with the
  `Co-Authored-By` line only. The desktop session strips any that slip through before opening a PR.
- **Say "branch ready: <names>" when done.** The desktop session builds and tests each branch the way
  CI does, checks it locally, and opens the PRs.

What the desktop session does when the cloud has finished:

1. Pull `cloud-mailbox` and read the report. Its questions go to the maintainer, renumbered.
2. Ask the maintainer the Priority of each cloud-filed issue, then set every field and the project
   Status as [Pull requests](#pull-requests) says.
3. For each cloud branch, in its own worktree: make a branch on the fork at the cloud branch's code
   commits, without the `.pr-body.md` commit (its text drafts the PR body); strip any
   `Claude-Session:` lines; merge the latest `development`; run `scripts/check-in-volume.sh`; check it in
   the local run against plain `development`, turning every check into a test.
4. Open each PR as this file says, with the real check results, and set the issue to In Progress.
5. Before a batch is merged, check all of its PRs merged together: two PRs can each pass CI and still
   fail together.
6. After the merges, delete the merged `cloud/` branches, then write the next batch into
   `cloud/TASKS.md` (the header stays; only the batch changes) and give the maintainer the start line.

A good batch is work that can be done and proven without the local run or the servers: code, unit
tests, deletions, investigations that end in a report, and smoke runs against a deployed environment.
Every open PR's branch goes under the batch's "Don't touch", so the cloud does not build on code that
is about to change.

## The work machine

The maintainer works on two machines. **The home machine does development; the work machine runs the tests**,
so each has the resources its job needs: a release tier and a full check competing for one machine's CPU is
what makes the paint check time out (#1716). Their two Claude Code sessions never talk directly. They exchange
files on the `work-mailbox` branch of the **private** repository `TamuGeoInnovation/work-mailbox`, which is never
merged into anything or from anything (#1862).

**The mailbox moved out of this repository on 24 December 2026** (#4273). It used to be the `work-mailbox` branch
of this public repository; it moved, with its full history, so reports can name private-repository files, servers
and machines, and it now serves every project (AggieMap, GIS Day, security, geoservices). The public branch here
holds only a pointer `DIRECTOR.md` and is no longer written: never read a batch from `origin/work-mailbox` or push
to it. Every mailbox tool fetches and pushes a remote named **`mailbox`**, added to this checkout:

```bash
git remote add mailbox git@github.com:TamuGeoInnovation/work-mailbox.git
```

The `cloud-mailbox` branch did not move: the cloud session can only reach this repository.

- **The home session writes the batch** into `work/TASKS.md`. Its header holds the rules, and each task names
  the issue to report on, the exact commit or how to find it, the commands, and what follows: tag or not.
- **The maintainer starts a session on any machine with one line**, adding its name and job for a new one:

  ```
  In your Tamu.GeoInnovation.js.monorepo checkout, add the private mailbox as remote mailbox (git@github.com:TamuGeoInnovation/work-mailbox.git) if it is missing, check out its work-mailbox branch, and do what DIRECTOR.md says.
  ```

- **`DIRECTOR.md` is on the `work-mailbox` branch of the private mailbox, not on `development`.** The rules for
  every machine - who directs, the machines and their folders, how to join, how batches and reports work - live
  there and nowhere else, because that branch is never merged. A fresh clone starts on `development`, where the
  file does not exist, so a new session that looks before switching branches concludes the instructions are
  missing (#3262). Add the `mailbox` remote if it is missing, fetch the branch first (`git fetch mailbox
  work-mailbox`, then `git switch -c work-mailbox --track mailbox/work-mailbox`, or read it in place with
  `git show mailbox/work-mailbox:DIRECTOR.md`) and do what it says. `origin/work-mailbox` is only the old
  pointer (#4273).
- **A machine that is new to the branch announces itself before anything else.** `DIRECTOR.md` opens with
  how: work out your name, create `<name>/TASKS.md`, `<name>/STATUS.md` and `<name>/reports/`, push them as
  `<name>: joined`, and only then listen. **Push first, even if you were given work in the same breath** -
  the push is what makes you addressable, and until it lands nobody can give you a batch or tell that you
  started. A session that finds no folder of its own has not been forgotten and must not stop; it is new, and
  announcing itself is its first job. On 20 October a machine was set up and never appeared on the branch,
  which is indistinguishable from never having been started ([#2005](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2005)).

- **The work session** does only that batch, runs each test from a worktree at the named commit, and posts
  status and results on the task's issue. It writes `work/reports/<yyyy-mm-dd>-<n>.md` and says "work report
  ready: <file>".
- **The home session** pulls `work-mailbox` from the `mailbox` remote, reads the report, and takes its questions to the maintainer.

**One asker, and each file has one writer** (#1886). On 18 October both sessions asked the maintainer the same
questions, and the work machine ran something he had told it directly that the home session then asked about
again. So:

- **Only the home session asks the maintainer to decide anything.** The work session never does: it puts
  questions in its report under **Questions for the home session**, with options and a recommendation. The home
  session asks once, and the answers go back in the next batch under **Decided**.
- **The home session writes only `work/TASKS.md`.** The work session writes only `work/STATUS.md` and its
  reports.
- **`work/STATUS.md` says what the work machine is doing:** what is running, from which commit, since when (US
  Central) and for which task, pushed the moment anything starts or finishes. The home session reads it before
  writing a batch or asking anything, and never runs or queues what it lists.
- **What the maintainer tells the work machine directly** it does, and records at once in `STATUS.md` under
  **Told directly**, so the home session does not ask it again.

**The work machine never touches production**: no deploy, promotion or approval. It pushes a `dev-*` tag only
when its task says so, and no other branches or tags. It opens no pull requests and merges nothing.

## Things that look broken but are not

- `scripts/check-in-volume.sh` exiting **125**, or `docker volume ls` not answering at all, is a full
  disk, not a broken branch. Docker returns 125 for a container it cannot create, which reads exactly like
  a failing check. The script now refuses first and says so; if you meet 125 anyway, look at free space
  before the diff (#3365).
- A map canvas blank for 20 to 40 seconds is Esri still drawing.
- `curl` returning `000` for a `*.tamu.edu` host is usually Git Bash's outdated CA bundle,
  not an unreachable host. Check in a browser before reporting it as down.
- Layers returning 404 on a hostname containing `dev` come from the development GIS server
  missing services that exist on production. `localhost` uses the production GIS server.
- **`Permission denied (publickey)` from a bash script run in PowerShell is the wrong bash, not a bad
  key.** `C:\Windows\System32\bash.exe` is WSL's, and System32 comes early in `PATH`, so a bare
  `bash scripts/<name>.sh` typed into PowerShell runs inside WSL, whose `~/.ssh` is empty. Every script
  here that reaches a remote dies at its first fetch. Call Git Bash by its full path -
  `& "C:\Program Files\Git\bin\bash.exe" scripts/<name>.sh` - or run it from a Git Bash window, where
  a bare `bash` is already the right one.

  **The tell appears once and then never again**: the first run asks whether github.com's authenticity
  can be established, which a machine whose `known_hosts` already has github.com cannot do. After that
  WSL writes its own `known_hosts` and all that is left is `Permission denied (publickey)`, which reads
  exactly like an expired key. It is not: check with `ssh -T git@github.com` **from Git Bash** before
  touching anything on GitHub. Setting `$env:HOME` does not help, because a Windows path does not reach
  into WSL's filesystem, and it fails the same way elevated or not. On 23 November 2026 this cost three
  attempts and two wrong diagnoses before anyone asked which `bash` was answering (#3273).
- **A one-line edit showing as a huge diff, a stray CR in an LF file, or a line split where nobody edited
  it is usually a doubled backslash that arrived single.** A command sent through Claude Code's Bash tool
  loses one level of backslashes before the shell sees it, quotes and quoted heredocs included. So
  `tr -d '\\r'` written into a Python step reaches Python as `'\r'` and writes a real carriage return, and
  `'%s\\n'` becomes a real newline that splits the line. The CR is invisible in `grep`, `sed -n` and the
  editor. Don't write escapes into shell at all: build the character in a small Python step, with
  `chr(92)` for a backslash, `chr(13)` for a CR and `os.path.join` for a path, or use the Edit tool, which
  passes text as written. Then check the bytes before committing: `file <path>` names CRLF, and
  `git diff --stat` against `git diff --stat --ignore-all-space` disagreeing wildly means endings were
  rewritten. That comparison misses a single CR inside one argument, so count them too, with no escape
  anywhere: `python -c "import sys; print(open(sys.argv[1], 'rb').read().count(13))" <path>` must print
  0, and `file <path>` must not mention `CR`. **Not `grep -c $'\r'`**: through the Bash tool it loses its
  backslash, counts every line with the letter "r", and calls a clean LF file all CR (#3798). Nor
  `git ls-files --eol`, which shows a lone CR as `-text`, not as a line ending. Why `.gitattributes` will
  not catch it is under
  [Things that are easy to get wrong](#things-that-are-easy-to-get-wrong). Three corrections in one
  session on 25 November 2026 before it was named (#3651).
- **A GraphQL rate limit whose own numbers say it is not rate-limiting, while REST answers normally.**
  Every GraphQL call fails, a bare `{viewer{login}}` included, with
  `{"type":"RATE_LIMIT","code":"graphql_rate_limit"}` — while `gh api rate_limit` reports thousands of
  GraphQL points remaining and a `reset` that slides *further away* each time it is read. The sliding is
  the tell: rejected calls never count against the bucket, so it cannot drain and the reset never
  arrives. The binding limit is a secondary throttle that `rate_limit` does not report, and it is
  intermittent — a probe succeeds and the real command seconds later does not. **REST is unaffected**,
  so when `gh pr create`, `gh issue create` or any `gh project` command dies this way, do the same thing
  over REST (`POST /repos/{owner}/{repo}/pulls`, `…/issues`, `…/issues/{n}/assignees`, `…/labels`)
  instead of waiting; PR 3975 was opened that way while `gh pr create` refused. Do not retry hard, which
  feeds it: loop over the work itself and mark each piece done the first time it lands (#3985).
- **`gh project item-list` answers `unknown owner type` here, while `item-add` and `item-edit` work.**
  A script that uses it to find an issue's project item finds nothing, sets nothing, and — inside a retry
  loop — blames the throttle above. On 29 November 2026 every "move the issue to In Progress" step did
  exactly that, silently, and two issues sat at Todo with their pull requests already on the board,
  because adding a pull request uses `item-add`. Find the item through GraphQL instead
  (`issueOrPullRequest(number:$n){ … projectItems(first:5){nodes{id project{number}}}}`), then
  `gh project item-edit --id <PVTI_…>` (#3985).
- **An issue from before 2022 still has a legacy base64 node id**, `MDU6SXNzdWU2ODE5NzM4NzM=` rather than
  `I_kwDO…`. A guard written as `case "$id" in I_*)` skips every such issue **without saying so**, which
  on a sweep of old issues means the oldest ones — the ones most likely to need the change — are the only
  ones that never get it. GitHub accepts the legacy id and answers with a deprecation warning, so accept
  both shapes, or do not match on the id at all and let the mutation's own error speak (#3985).
