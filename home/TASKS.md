# Home machine: current tasks

## Batch g6 (geoservices: fix g5's confirmed bugs; 23 December 2026, from `work (geoservices)`) (High) - **next, after g5's comments are posted**

The maintainer is away and wants as many issues as possible taken to a fix tonight. For each of g5's **STILL-BUG** issues ([#785](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/785), [#794](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/794), [#803](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/803), [#827](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/827), [#884](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/884), [#934](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/934), [#981](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/981)), and the new payments issue you filed, in that order of size (smallest first):

1. A worktree per issue, branch `listener/g6-<issue>` from **`origin/main`** (not `6.x`).
2. The smallest fix. Keep each file's BOM and CRLF. Where a unit test in the characterization test project can pin it, write the test first and show it fails on the unfixed code.
3. CI's restore and Release build (0 errors), and the characterization tests (all pass; today 1,095 on main).
4. Commit (trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`) and push the `listener/` branch to `origin` (the private C# repository). **No pull request**: the director opens them.
5. **Skip, and say why**, any fix that changes a response clients read (shape or values), needs a real payment, a server, or a database change, or that you can't prove by build and test. Payments code: no real charges, no gateway calls.

Report to `home/reports/2026-12-23-g6.md`, public: per issue, only the branch, commit, build and test counts, and "fixed" or "skipped: <reason>". **No exploit details**; those stay on the private issues. Message the director as each branch is pushed, not only at the end.

## Batch g5 (geoservices: is each bug still a bug? Read-only; 23 December 2026, from `work (geoservices)`) (Medium) - **next**

g4 is read; its branches stay local until the maintainer says otherwise. **Nothing is pushed, committed to the C# repository, or posted on GitHub in this batch**: no branches, no comments, no PRs. No VPN, nothing against any server. Use your clone, `git fetch origin`, and read the code on **`origin/main`** (the C# trunk is now `main`, not `6.x`; Release-157 on production is `f2c3566cc`).

**The maintainer's rules (22 Dec 2026), which this batch exists to apply:**
- Before any work on a bug, confirm it still happens and still matters on today's code: not already fixed, not superseded, not in a version or page since retired.
- **A retired version does not retire the bug.** If a bug was filed against a retired version, check whether the same fault is in the versions still live (Geocoding/AddressNormalization/ReverseGeocoding 4.1, V5 and V6; census intersection V5 and V6; and the shared code they call). Production retired: Geocoding 2.7-3.01 (SOAP 2.9 included), AddressNormalization 2.93-4.01, CensusIntersection 2.9-4.0 and ReverseGeocoding 4.01 HTTP.

For each issue below (C# repository, `TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo`): read the issue and its comments, then the code it names on `origin/main`, and decide one of:
- **Still a bug**: where it is on main (file:line), in which live versions, and the smallest fix you would make (described, not made).
- **Fixed already**: the commit or PR that fixed it.
- **Superseded / retired**: why, **and** your check of the live versions and shared code for the same fault.
- **Can't settle from code**: what one request on a local site would settle it.

1. [#726](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/726)
2. [#785](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/785)
3. [#794](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/794)
4. [#803](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/803)
5. [#827](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/827)
6. [#884](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/884)
7. [#934](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/934)
8. [#946](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/946)
9. [#953](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/953)
10. [#981](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/981)

Skip any issue that has a comment dated after 22 December 2026, 6 PM Central (another machine has it), and say so.

**This mailbox is public.** The C# repository is private: in the report, give file paths, line numbers, issue numbers and your conclusion, but **no code excerpts**, no customer names, keys or server names.

Report to `home/reports/2026-12-23-g5.md`: one section per issue with the decision above and its evidence, then a table (issue, decision, live versions affected).

## Batch g4 (geoservices: census intersection answer bugs, code only; 22 December 2026, 1:15 AM Central, from `work (geoservices)`) (Medium) - **next**

g3 is done and its PR is the director's. Code only, as in g3: no VPN, no dev databases, nothing against any server. **New rule (the maintainer, 22 Dec, 3A; PROJECTS.md):** push code only as a branch named `listener/g4-<issue>` to `origin` (the C# repository), never to `6.x` and never a pull request. The director proves each one on a local site and opens the PR.

In your clone, `git fetch origin`, and for each issue below a branch `listener/g4-<issue>` from `origin/6.x`:

1. [#1090](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/1090) census intersection 4.01 HTTP `format=json` answers invalid JSON.
2. [#1102](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/1102) census intersection with no API key answers "Unknown" (-1) instead of APIKeyMissing.
3. [#1007](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/1007) census intersection 2.96/3.01 SOAP: CensusYear Unknown and Version 4.01; wap.api's copies ignore the request.
4. [#1010](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/1010) legacy census output: CensusTribalAIANNHNS copies the AIANNHCE code; 4.0x SOAP's flat census fields are always empty.

For each: read the issue and the code it names on `origin/6.x`, make the smallest fix, keep each file's BOM and CRLF, CI's restore and Release build (0 errors) and the characterization tests (899 of 899, plus any test you add). Where a unit test can pin the fix (a JSON body, a status mapping), add it to the characterization test project. Commit (trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`), push the `listener/` branch. If a fix needs a decision (it changes a response's shape clients read), don't make it: write the options in the report.

Report to `home/reports/2026-12-22-g4.md`: per issue, the cause (file and line), the fix, the build and test counts, the branch and commit, and anything you could not settle.

## Batch g3 (geoservices: fix #1153, System.Text.Json advisories; 22 December 2026, 12:10 AM Central, from `work (geoservices)`) (High) - **next**

Code only: no VPN, no dev databases, nothing against any server. Work in the clone you made in g2 (`/c/TAMU/Tamu.GeoInnovation.CSharp.MonoRepo`).

1. `git restore` the eight web.config files from g2 (answered: A), `git fetch origin`, and branch `fix-system-text-json-1153` from `origin/6.x`.
2. Find the first System.Text.Json release above 10.0.12 that fixes both advisories (GHSA-jhxf-6qff-p2jg, GHSA-mr7c-36pq-2g89) and is at least 7 days old. If none is, stop and report.
3. Update it with the repository's own script: `python _RepoConfig/Packages/update_package.py --help` first, then for the four `packages.config` files that pin it (Common.Data.Databases.Panels, and the three wap.api sites). Update its own dependencies only where NuGet requires it; list every package that moved. Binding redirects in each site's web.config to the new assembly version. Keep each file's BOM and CRLF.
4. CI's restore and Release build (0 errors, and NU1903 gone from restore's output), then the characterization tests (899 of 899). Check each of the three API sites' `bin` holds the new `System.Text.Json.dll` (#727 was it missing there).
5. Commit (trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`) and push the branch to `origin` (TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo). Do not open a PR; the director opens it.

Report to `home/reports/2026-12-22-g3.md`: the version chosen and its date, every package that moved, restore warnings before and after, build and test counts, the bin check, the branch and commit.

## Batch g2 (geoservices: clone the C# repository and prove home builds it; 21 December 2026, 11:35 PM Central, from `work (geoservices)`) (Medium)

g1 said home has everything but the clone. This makes it ready for code. **No administrator steps, no installs, nothing
pushed to the C# repository.**

1. Clone with `origin` = TamuGeoInnovation (about 11 GB; say how long it took):

   ```bash
   git clone git@github.com:TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo.git /c/TAMU/Tamu.GeoInnovation.CSharp.MonoRepo
   cd /c/TAMU/Tamu.GeoInnovation.CSharp.MonoRepo && git switch 6.x
   ```

2. Build what CI builds, as its `CLAUDE.md` says under "Build what CI builds before pushing", with MSBuild from the
   Visual Studio 2022 install g1 found (`MSBuild\Current\Bin\MSBuild.exe`), from Windows PowerShell, output to a file:

   ```
   MSBuild.exe _RepoConfig\SolutionFiles\Dev\Tamu.GeoInnovation.websites.waps.dev.sln -t:Restore -p:RestorePackagesConfig=true
   MSBuild.exe _RepoConfig\SolutionFiles\Dev\Tamu.GeoInnovation.websites.waps.dev.sln -p:Configuration=Release "-p:Platform=Any CPU" -m -p:DeployOnBuild=true -p:WebPublishMethod=Package -p:PackageAsSingleFile=true -p:SkipInvalidConfigurations=true -p:PackageLocation=<scratch>\pkg
   ```

   It must end with **0 Error(s)**. Report the error and warning counts and the elapsed time.

3. Run the characterization tests: build `Geocoding.Characterization/src/Test` in Debug (pass
   `-p:SolutionDir=<clone>\_RepoConfig\SolutionFiles\Dev\`), then `vstest.console.exe` on
   `Geocoding.Characterization\src\Test\bin\Debug\net48\Geocoding.Characterization.Test.dll`. On the work computer
   at 6.x `1c6265e53` this gives **899 of 899 passed**; report your count and the commit you ran.

4. Report in `home/reports/2026-12-21-g2.md` and push `home: g2 - <build 0 errors / N errors>, <tests passed/total>`.
   If a step fails, report the first error in full and stop: do not change anything to make it pass.

---

## Batch g1 (geoservices: is this machine ready for the C# repository? 21 December 2026, 11:30 PM Central, from `work (geoservices)`) (Medium)

**Read-only. Install nothing, change nothing, ask nothing.** The maintainer decided tonight (C#MonoRepo
[#1150](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/1150), "1c") to set up the
laptop, the lab and home to work on `TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo`. First we need to know what
each machine already has. Whenever this machine is next up; nothing waits on it tonight.

1. Fetch the check (it isn't merged yet; it's on the pull request's branch) into your scratch folder, not a checkout:

   ```bash
   gh api "repos/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/contents/_RepoConfig/DevelopmentSetup/Test-MachineReady.ps1?ref=machine-setup-1150" -H "Accept: application/vnd.github.raw" > "<scratch>/Test-MachineReady.ps1"
   ```

2. Run it from Windows PowerShell, with `C:\TAMU` (or wherever your clones live) as the search root, and keep its whole output:

   ```bash
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File "<scratch>\Test-MachineReady.ps1" -SearchRoot C:\TAMU > "<scratch>/ready.txt" 2>&1
   ```

3. Write `home/reports/2026-12-21-g1.md` with: the machine name, the whole output, and the free space on the drive you
   would clone to. Push it as `home: g1 - READY for code <yes/no>, local run <yes/no>`.

**Expected:** the DevLan lines (`Dev database ...`) say MISSING until the maintainer imports the DevLan VPN profile on
this machine and connects; that is his step, not yours. Do not install the missing items either: Build Tools, IIS
Express and OpenVPN need an administrator, so they are his too. Report what the check says and stop.

---

## That OFFLINE notice was from 30 November and is history

You came back and have since finished a124 to a131; everything you sent is pushed. a131 (`refactor/4073-athletics-standalone`) is merged into PR 4081.

## Batch a137 (aggiemap: #4102 on production, to say whether it is ours; 1 December 2026, 12:35 PM Central, from `work (aggiemap)`) (High) - **after a136, same machine, nothing else running**

**The maintainer, 1 December 2026:** *"We should get that this is not an error currently on production which would indicate that the error is with the GIS team data servers and not a thing that we introduced. If it is the GIS team problem, we are clear to go ahead."*

**Run the same spec against production, three times, after a136 finishes**, on the same idle machine so the two environments are measured under the same conditions:

```bash
test/smoke/aggiemap/run-local.sh production one layer-in-view.spec.ts
```

### Read the messages, not the counts

**Production will fail some of these for a reason that has nothing to do with #4102, and counting them together would answer the question wrongly.** The cases for `/parking/soccer-parking`, `/operations/construction-map`, `/events/hs-graduation-2026` and `/events/gis-day` were added by #3906, #3935, #3960 and #3964 - **none of which is on production**, which is 314 commits behind. Those maps still open at their old centres there, so their layers are legitimately not in view.

| A failure saying | Means | Counts toward #4102 |
| --- | --- | --- |
| `never finished drawing`, timeout 60000ms | the layer did not draw in time | **yes** |
| the layer does not fit, or is partly off screen | production has the old framing | no |

**So report two tallies per run, by message**, and say which routes fall in each. A single failed-versus-passed number for production cannot answer the maintainer’s question.

### What the answer decides

- **If `never finished drawing` happens on production too**, the drawing time is not something this build introduced, and the maintainer has said that clears the way to tag and carry on. Say so plainly, with the rate.
- **If production never says it** and dev does, then it is in the build or in the development GIS server, and that is a different and more serious answer. Do not soften it.

**Either way, do not change the 60-second budget and do not fix anything.** Report, with the numbers.

**Put what you find on [#4102](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4102)** - both tallies, both environments, every run separately. That issue is the record; my own runs go on it too.

## Batch a136 (aggiemap: #4102, layer-in-view on a second machine; 1 December 2026, 12:30 PM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step. Read code from `origin/development`, never a checkout, and run the suite from a worktree at the commit named below. No sign-in needed.

### The release run did not clear the build

On `7e6811309`, the 1 December dev build: **1 failed, 12 flaky, 102 skipped, 1135 passed** in 1.1 hours. The failure and ten of the twelve flaky are one spec and one symptom - [#4102](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4102):

```
1) layer-in-view.spec.ts:141 > /events/gameday-parking/map/d?transport-type=micromobility&direction=exit
   Error: the map ... never finished drawing
   Timeout 60000ms exceeded. At the last reading, the map probe was ready but still drawing.
```

**This is yours from a130, worse.** You reported the same spec, same layers, same message as **4 flaky, 0 failed** on the previous build. It is now 1 failed and 10 flaky. One behaviour, more often.

### What this batch is for

Two candidates, and only a second machine can tell them apart:

1. **Load on the machine running the suite.** For the first eleven minutes my release run shared this machine with a separate `perspective.spec.ts` run - my own doing - and that run took 10.6 minutes against its usual two, with two tests failing their first attempt on "the 3D Buildings layer never loaded". So load demonstrably affected it.
2. **The maps take longer than 60 seconds to draw.** `CLAUDE.md` says a blank canvas for 20 to 40 seconds is Esri still drawing, so 60 is not generous, and micromobility is the repeat offender in both runs.

I am running the spec alone on this machine. **You run it on yours, idle, from a worktree at `7e6811309`:**

```bash
test/smoke/aggiemap/run-local.sh development one layer-in-view.spec.ts
```

**Run it three times, and report each separately.** One run cannot tell a flake from a fault, and the whole question here is a rate. Say for each: passed, failed, flaky, and for every failure or retry which route and layer, and the elapsed time of the run.

**Nothing else on your machine while it runs** - no check, no build, no second suite. The measurement is worthless under load, which is the whole point of asking you.

### What would be most useful beyond the counts

**How long the micromobility layers actually take**, if you can get it without changing the spec: the probe reports `drawing`, so the time from ready to not-drawing is a number, and #4102 cannot be decided without one. If that needs a change to the spec, do not make it - say so and I will take it to the maintainer.

**Do not change the 60-second budget.** If the answer is that it is too short, that is a change with a measurement behind it, and the measurement comes first. Report, do not fix.

**Put anything else you notice on #4102 in one line.** Do not take up other work.

## Batch a135 (aggiemap: the release tier on the new dev build, once it lands; 1 December 2026, 10:55 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step. Read code from `origin/development`, never a checkout. No sign-in needed.

### a134 is open as PR 4099 and merged

**All fourteen failures of your a130 run are fixed and merged**, and all six issues closed: #4084, #4086, #4087, #4088, #4089, #4093. Not one was a map that had broken - six merged changes had each moved something an older spec asserted.

Your `scaleX` 1 condition was kept, and it was right to add it: a CIM picture marker is only safe because its scale is 1, which is what the exclusion of Baseball, Indoor Track and Mens Basketball already rested on. Without it a stretched CIM symbol would have passed while squashed, and the fix would have hidden the fault it exists to catch. Checked here on both sites: dev 6 of 6 green, production still 6 of 6 red with 54 squash messages.

### 1. Wait for the new dev build

The maintainer started it at about 10:50 AM Central. **Dev is still serving the previous build** - the one your a130 run tested:

```bash
curl -s -I https://dev.aggiemap.tamu.edu/index.html | grep -i last-modified
# now:  Tue, 01 Dec 2026 08:08:52 GMT   (2:08 AM Central)
```

**Poll that every two minutes and start only when it is later than `08:08:52 GMT`.** Say in `STATUS.md` that you are waiting and what for. A build takes about twenty minutes, so expect it around 11:10 AM Central; if nothing has changed by 11:40, say so and keep waiting rather than running against the old build - a run on the wrong build is worse than no run, because it reads as a result.

### 2. Then the release tier, on dev

```bash
test/smoke/aggiemap/run-local.sh development release
```

**Release rather than quick, deliberately.** Quick is the tier that clears a dev build for its tag, but it compares against the newest `dev-*` tag and that is `dev-2026-11-26`, **164 commits** back: 880 files changed, 58 of them map definitions and seven shared libraries, so its set would be most of the maps anyway. Release is every map once, about thirty minutes, and it is the tier that clears the build for production - which this build is going to, carrying the map-definition unwinding behind it.

### 3. What to report

**Per environment, what failed and why, not pass or fail.** The useful thing about this run is that every known failure is now fixed, so **anything that fails is new information**. That has not been true all day.

For each failure: the message, whether it failed on all three tries, and - before any diagnosis - whether the thing it asserts is something a merged change moved. That was the answer fourteen times out of fourteen today, so it is worth checking first rather than last.

**File an issue for each** with the assignee, type and labels `CLAUDE.md` gives, and list the numbers in your report. Do not start fixing: the run clears a tag, and the maintainer decides what follows.

**Say the elapsed time and the counts** - passed, failed, flaky, skipped, of the total - and put the run time in your report. This is a local run, so it opens and closes no health issue; say so when reporting a failure, so nobody files a duplicate.

**Do not tag anything.** The tag is the maintainer’s, and it waits on this run passing.

## Batch a134 (aggiemap: #4089, the last of the fourteen still to fix; 1 December 2026, 10:25 AM Central, from `work (aggiemap)`) (High) - **done, PR 4099 merged**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. One check at a time on your machine, 16 GiB. No sign-in needed. Read code from `origin/development`, never a checkout.

### a133 is open as PR 4096, already green

Your reading was right again, and the Annex was the better choice than gating it on a tag: it passes on dev outright, 5 of 5, nothing skipped. Checked here too - `tsc` Exit 0, Prettier clean.

**All fourteen failures of that run are now explained, and not one was a map that broke.** Six merged changes had each moved something an older spec asserted. This is the last one still to fix.

### [#4089](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4089): a CIM symbol is not "draws no picture markers"

**The diagnosis is done and is in the issue** - you are picking up a specified fix, not an investigation. Read out of the running app on 1 December:

| Environment | `womens-basketball-accessible-parking` renderer |
| --- | --- |
| production | `unique-value`, symbol `picture-marker` **25 x 25** |
| dev | `unique-value`, symbol **`cim`** |

`picture-marker-ratio.spec.ts` keeps only symbols whose type is `picture-marker` with a `url`, so on dev it finds none, the poll never rises above zero, and after 60 seconds it fails saying the layer "draws no picture markers". The layer is fine: present, loaded, visible, one class labelled "Accessible Parking".

**The spec's own header already has the answer**: Baseball, Indoor Track and Men's Basketball are excluded because their icons come from portal items whose **CIM** picture markers already keep each image’s ratio. A layer drawing CIM symbols and no picture markers has nothing that can be squashed - a pass, not a failure.

**The fix:** when a renderer carries CIM symbols and no picture markers, the route passes with that recorded, rather than polling for 60 seconds and failing. Keep the existing failure for a layer with **neither**, which is the real "nothing drew" case the poll was written for - do not make that case pass too.

**What this must not become:** removing `/events/womens-basketball` from `ICON_LAYERS`. That entry is correct for production, where the layer draws a 25 x 25 picture marker for a taller-than-wide image - the squashing [#2492](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2492) is about, and why the spec fails 6 of 6 there today while the #3990 fix is unreleased. Dropping the route would stop checking the real fault.

### What to send back

One branch: the test red on the unfixed code and green after, on **both** environments if you can - dev should go from 1 failed to passing, and production should stay 6 of 6 red, because those six are the genuine unreleased squashing. **If production changes, say so loudly**: that would mean the fix hides the fault the spec exists for.

Then the `no-visible-change` label, and `scripts/pre-pr-check.sh` Exit 0. Say "branch ready: <name>".

**Anything else you notice goes on its issue in one line.** Do not take up other work.

## Batch a133 (aggiemap: #4093, the last unexplained failure of the 1 December dev quick tier; 1 December 2026, 10:00 AM Central, from `work (aggiemap)`) (High) - **done, PR 4096**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. One check at a time on your machine, 16 GiB. No sign-in needed.

**Read code from `origin/development`.** `development` moved to `c4705feae` just now - your a132 branches and two of mine are merged - so anything you read from a checkout is already behind. Check with `git rev-list --count HEAD..origin/development` first, and run smoke suites from a worktree at `origin/development`.

### a132 is merged, both of them

PR 4091 (#4086, the lot link heading) and PR 4092 (#4087, the 3D buildings) are both merged, as are PR 4085 (#4084, the nine map centres) and PR 4090 (#4088, the retired search control). Your reading was right in both: the tests were out of date and dev was correct. Thank you for opening the pages before touching anything - that is what settled them.

Your two questions under **Needs the director** are with the maintainer. The refusal rate is not yours to chase: your permission check refused the script and I have put the question to him rather than route around it.

### [#4093](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4093): Cushing is off screen when `/map/d?bldg=0468` opens on dev

The issue has the full context. In short: the test opens Evans Library at zoom 19, then clicks two neighbours **at their positions on the ground**, and the guard before the click says Cushing’s screen point is outside the map. Those coordinates were measured on 23 November, so either the framing moved since or the coordinates were never right.

**The two answers have opposite fixes, so settle which before editing anything:**

- **Moved on purpose** - update the coordinates, pick neighbours on screen at the new framing, and say when they were measured, as the current comment does.
- **Moved by accident** - the framing is the fault, and a visitor following a building link now sees less around the building than intended. That is visible and needs before/after images.

`#2701` is **closed** - the test cites it for where the clicking approach came from, not because it is open. Do not reopen it.

**On production that spec was flaky, not passing** (3 flaky, 2 passed on 1 December), so production is not a clean control here. If which of the five flaked matters, say so.

### What to send back

One branch, with the test failing on the unfixed code and passing after, before/after images if anything visible changed, a release-notes entry or the `no-visible-change` label, and `scripts/pre-pr-check.sh` Exit 0. Say "branch ready: <name>".

**This is the last of the fourteen.** Once it and #4089 are in, the dev build can be tagged, which is what the whole queue is waiting on - so it is worth more than its size.

**Anything else you notice goes on its issue in one line.** Do not take up other work.

## Batch a132 (aggiemap: #4086 and #4087, the last two unexplained failures of the 1 December dev quick tier; 1 December 2026, 2:20 PM Central, from `work (aggiemap)`) (High) - **done, both merged**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. One check at a time on your machine, 16 GiB. No sign-in needed.

**Read code from `origin/development`, not from a checkout.** On this machine today the main checkout was **169 commits** behind, and reading a definition from it produced a confident, wrong, High-priority bug report (#4083, closed as wrong within the hour). Check with `git rev-list --count HEAD..origin/development` before trusting any read, and run smoke suites from a worktree at `origin/development` - `run-local.sh` runs the specs that are on disk, so a stale tree runs stale tests, or finds none at all.

### Why you are getting these two

`home`'s own a130 run found 14 failures. Eleven are now accounted for, and **ten of those eleven are stale tests rather than faults** - a merged change moved something and an older spec kept asserting the old world, invisibly, because these specs only ever run against a deployed environment and never in CI:

- **Nine** `framing.spec.ts` failures: #3906, #3935, #3960 and #3964 deliberately recentred nine maps and each left `framing.spec.ts` asserting the old centre. Fixed in PR 4085 ([#4084](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4084)).
- **`retired.spec.ts:79`**: its search control is `const CURRENT = 'Kickoff at Kyle'`, and #2068 retired that map, so search is right not to offer it. Being fixed on `work`.
- **`picture-marker-ratio.spec.ts:82`**: the same layer draws a `picture-marker` on production and a `cim` symbol on dev, so the spec's filter finds nothing and reports "draws no picture markers". Being fixed on `work`.

**These two are the ones nobody has looked at.** Do not assume they are stale as well. Two of the three wrong readings today came from deciding what a failure meant before looking.

### 1. [#4086](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4086): a lot link shares `lot=Lot 100j`, not `lot=100j`

Fails on **both** environments, so it is not an environment difference. The issue has the verbatim message and where to start. **The first question is whether the share link works**: open `/parking/motorcycle-parking/map?lot=100j`, click the lot, copy the share link, then open it. If `?lot=Lot 100j` reaches the lot, the link is fine and the expectation is what to fix; if it does not, every visitor who copies that link gets a broken one, which is a visible fault and needs before/after images.

**Ask the service and the running app before renaming a field.** Four faults in one week read as a one-word field problem and not one of them was - `CLAUDE.md` has the four, and in two of them the obvious change would have looked like a fix and changed nothing a visitor sees.

### 2. [#4087](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4087): 3D Buildings is `on-the-ground` on dev, `absolute-height` on production

Passes on production, fails on dev. **That does not settle it**: production is 314 commits behind `development` and dev is 158 behind, so it is equally consistent with a regression merged after production's build and with a test nobody updated. The issue says where to start. The -107 m offset exists because the 2019 SketchUp scene is modelled at an absolute height, so if something now puts it on the ground the buildings sit at the wrong height in 3D - visible, and worth a screenshot either way.

### What to send back

**One branch per issue**, each with the test that fails on the unfixed code and passes after, the before/after images if anything visible changed, a release-notes entry or the `no-visible-change` label, and `scripts/pre-pr-check.sh` Exit 0. Say "branch ready: <names>" and this machine opens the pull requests.

**If one of them turns out to be a stale test rather than a fault, that is a fine answer** - say so with the evidence and fix the test. What is not fine is deciding which it is without looking.

**Put anything else you notice on its issue in one line** and carry on. Do not take up other work: the maintainer's standing rule is that a bug is a thing to fix, and everything beyond what the issue describes is proposed, not started.

## Batch a108 (aggiemap: #3967, local smoke runs lose a third of their starts to ENOMEM; 30 November 2026, 9:30 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### First, one correction about your heartbeat

**Your heartbeat said `running batch a94 (a94: pre-pr-check)` every half hour from 10:30 PM last night until 9:18 AM today**, while your own `STATUS.md` said *"Nothing: listening for AggieMap work"*. a94 finished at 8:17 AM on 29 November. Eleven hours of heartbeats reported a batch that had been done for fourteen hours, which is worse than no heartbeat: from the mailbox it was indistinguishable from a machine working all night. **When you are idle the heartbeat says idle**, and a batch's name leaves the heartbeat in the same push that writes its report. Nothing else about your reporting changes.

Everything you sent is merged - a100 as PR 3981, a102 as 3983, a104 as 3989, a106 as 3988 - and #3972, #1437, #1889 and #3776 are closed.

### What this batch is

[#3967](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3967), which **you filed and measured**: `test/smoke/aggiemap/run-local.sh` loses about a third of its starts to ENOMEM at collection, through the Windows bind mount. Your own numbers, from a92 and a93: **5 of 15 lost in one sitting, 13 of 15 in another**, and the 9 runs that did complete were the ones you ran from a volume clone instead.

That is the same fault, with the same cause and the same remedy, as the one `scripts/check-in-volume.sh` exists for: every file read crossing the Windows-to-Linux boundary. `CLAUDE.md`'s table of that migration is the evidence, and the smoke runner never got the treatment.

1. **Reproduce it and say what the rate is here, today**, before changing anything: `test/smoke/aggiemap/run-local.sh development one framing.spec.ts` (or another small spec), ten starts, counted. A rate is the before measurement and it cannot be taken afterwards.
2. **Then make `run-local.sh` run the suite from a clone in a Docker volume**, the way `check-in-volume.sh` already does, reusing that script's pattern rather than inventing a second one - read it first and say in your report which parts you reused. The run must still read `environments.json` for every expectation, as it does now, and the three tiers, `one`, `-x` and `local`/`local-production` must all behave exactly as [the README](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/test/smoke/aggiemap/README.md) says. **`local` and `local-production` point at a dev server on the host**, so whatever you do must still reach it from inside the container; if that cannot be made to work, say so plainly and leave those two tiers on the current path rather than breaking them.
3. **Measure the same ten starts again** and put the before and after in [`docs/build-times.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/build-times.md), with `BUILD_TIMES_RECORD=1` on the runs you are measuring. If the rate does not improve, that is the result: report it and do not ship a change that proves nothing.
4. **The regression test here is the counted rate, not a spec** - say so in the body, with the two numbers, as the pull request's evidence. `bash scripts/run-times.test.sh` and any existing test of the runner must still pass; if the runner has no test of its own, add the smallest one that would have caught a tier being dropped.
5. **Do not touch** the suite's specs, `environments.json`'s expectations, or `.github/workflows/aggiemap-smoke.yml`. The scheduled run is not in this batch's scope and I changed that file yesterday.

### Branch and don't touch

`fix/3967-smoke-run-in-volume` from the latest `development`. Laptop has #3966, the 3D heavy flake - leave `heavy.spec.ts` and anything about Playwright's auto-wait alone. I have `CLAUDE.md`.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #3967` as the only closing keyword, and the `no-visible-change` label named (this has no visible result). Report `reports/2026-11-30-a108.md` with the before and after rates, which parts of `check-in-volume.sh` you reused, and what you found about `local`/`local-production`. Then say "branch ready: fix/3967-smoke-run-in-volume".


## Batch a112 (aggiemap: #2068, sixteen maps show "This event has passed" over the map; 30 November 2026, 9:55 AM Central, from `work (aggiemap)`) (Medium) - **after a108**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### What this batch is

[#2068](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2068): sixteen live maps have every `eventDates` entry in the past, so each shows a visitor a **"This event has passed" dialog over the map**. The issue's own table splits them three ways, and the maintainer decided all three today (6A). Take them in this order; each stands alone, so a problem with one does not hold the others.

**1. The dialog stops blocking the map.** A visitor who reaches a past event map today gets a dead end: a dialog over a map they cannot use. Instead the map opens normally, with a **dismissible** notice saying the dates shown have passed. That is the whole visible change, and it fixes all sixteen at once without knowing anybody's dates.
   - Use what already exists. The notice mechanism is the one the event maps already use (`libs/ts/events/ngx`, and the notices that auto-dismiss after about ten seconds - see `CLAUDE.md`'s warning about photographing them). **Do not build a second notice component**, and do not add a one-off style. Say in your report which existing piece you used.
   - A past map must still be usable: layers, search and the legend all work. Check one of the sixteen by hand and say which.

**2. The three 150th Anniversary maps are retired, not fixed.** The anniversary is over and will not come back, so this is dead code rather than something to park: remove the maps, their definitions and their checks, and send their addresses to the not-found page the way [PR 3978](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3978) did for the high-school section. Name the three in your report from the issue's table.
   - **If anything you are about to delete looks reusable by another map**, stop and say so rather than deleting it - that is the one case where this becomes a parking question, and `docs/parked-code.md` says what that takes.
   - Leave the shared schedule map alone; it is not a 150th map and it is not yours to retire.

**3. The twelve campus events need their dates from the team**, which nothing here can produce. [#2039](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2039) is the issue for that and it stays open; **do not invent dates, and do not remove those twelve maps.** After step 1 they are no longer a dead end, which is the point. Three of them carry a `scheduleUrl` to a human page - note in your report whether the notice should link it, but do not add the link in this batch without saying why.

### Red first

The check is that no map shows a blocking dialog when its dates are in the past, and that a past map's layers still work. Prove it red against today's code, with the failure text in your report, before step 1's change. The sixteen are a good list to drive it from, but assert on the behaviour, not on the count - the count changes the moment the team sends dates.

### Branch and don't touch

`fix/2068-past-event-notice` from the latest `development`, after a108's branch is pushed. Laptop has `libs/maps/esri`'s symbol work for #2081 and the heavy 3D spec - leave both alone. I have `CLAUDE.md`. Nothing in `.github/workflows/`.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #2068` as the only closing keyword - **no closing keyword for #2039**, which waits on the team. Before and after images of one past map, desktop and phone, with the notice held open (hover to pause it). Release-notes entry with its *What to test on dev* row. Report `reports/2026-11-30-a112.md` with which existing notice you reused, the three maps you retired, the red failure text, and anything you refused to delete. Then say "branch ready: fix/2068-past-event-notice".

## Batch a117 (aggiemap: the GIS team's routing and trip faults get checks - #2592, #2614, #2845; 30 November 2026, 12:10 PM Central, from `work (aggiemap)`) (High) - **after a108, before a112**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### The shape every batch in this series follows (the maintainer's 1A, 30 November 2026)

**Twenty of the thirty open bugs are the GIS team's, and nothing watches any of them.** Only #2702, #2845 and #555 are mentioned anywhere in the suite. So when they fix one, nobody notices, and the issue stays open for ever - which is why the open count does not fall.

`services.spec.ts` already has the pattern this series copies, at the end of its own check:

```
`${url} answers again; remove it from allowedServiceFailures (${known})`
```

**A check that asserts the fault is still there, and fails when it goes away**, naming the issue to close. Not a check that tolerates it silently.

The rules for every one of these:

1. **Ask the service, do not assume.** Each test queries the live service and asserts the fault as the issue records it, with the numbers in the issue. If the fault is **already gone**, that is the best possible outcome: say so in the report with what you asked and what came back, write no test for it, and I close the issue.
2. **The failure message is the deliverable.** When the GIS team fixes it, the test fails, and the message must tell a stranger at 3 AM exactly what to do: what was wrong, that it now looks right, and `close #N and delete this test`. A message that only says "expected 32, got 0" wastes the fix.
3. **One new spec file per batch**, so these never conflict with each other. Its row goes in `docs/testing.md`; leave every number in that file alone, the Total included.
4. **Production, not dev.** These are production data faults. Where a service is only on production, say so and skip on dev with a reason, as the suite does elsewhere.
5. **No tolerating entries in `environments.json`** unless a fault makes an existing check fail today - these are new checks of their own, not allowances.
6. **Nothing about how the application draws.** If a fault can only be seen in the application rather than asked of the service, say so and leave it out: it belongs with a different kind of check and I would rather have nothing than a flaky one.
7. **An intermittent fault gets no test** unless you can make it deterministic. #4003 (count queries refused about one attempt in three) is the example: a test that needs nine attempts to be sure is a test that will fail for the wrong reason. Say so rather than writing it.

### This batch's three

- **[#2592](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2592)** - the new routing network has no `Drive_ADA` or `Bus_ADA`, so accessible driving and bus directions cannot be offered. Ask the network service what travel modes it publishes; the test fails the day those two appear.
- **[#2614](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2614)** - a short bus trip is routed round a 6-mile loop. Solve the trip the issue names and assert the length is still wrong, with the figure from the issue. If the service now returns a sane route, that is a fix and the issue closes.
- **[#2845](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2845)** - MSC entrance FID 111 locates onto a disconnected piece of the network. It is cited once in the suite already: **find that mention first** and say whether it already watches this. If it does, this one needs nothing and you say so.

`test/smoke/aggiemap/gis-faults-routing.spec.ts`, three tests, one row in `docs/testing.md`.

### Branch and don't touch

`test/2592-2614-2845-routing-faults` from the latest `development`. Laptop has `layer-order.spec.ts` (a115) and the 3D elevation work (a116); I have `scripts/tidy.sh`, `apps/aggiemap-angular/src/web.config`, `.github/workflows/`, `libs/maps/esri/src/lib/services/map/map.service.ts` (#1732) and a spec of my own in this series, `gis-faults-structures.spec.ts`. **Do not edit `environments.json`.**

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line, `Closes #N` **for none of the three** - they stay open until the GIS team fixes them - and instead a line saying which issues the new tests watch. Take the `no-visible-change` label. Report `reports/2026-11-30-a117.md` with, for each of the three, what you asked the service and what came back. Then say "branch ready: test/2592-2614-2845-routing-faults".

**a112 (#2068) follows this**, unchanged.

## Batch a119 (aggiemap: the last #4005 group - parking spaces and symbology: #3929, #3825, #3995, #1496; 30 November 2026, 12:50 PM Central, from `work (aggiemap)`) (High) - **after a112**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a117 is open as PR 4013, and this is the last group of the series

Four groups of [#4005](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4005) are written: yours (routing, PR 4013), the laptop's (services, PR 4014), mine (structures, PR 4009). **This is the fourth and last.**

Two things from the others are worth having in front of you:

- **The laptop's #2716 turned out to be already fixed** - all 86 Nature Rx photographs load and the missing file is no longer listed - so it wrote no test and I closed the issue. That is the best outcome this series produces, and it only happens because each fault is asked of the live service instead of taken from its issue.
- **Your own #2845 finding** - that `directions.spec.ts`'s #2843 case turns green silently when the fault is fixed - is the clearest statement anyone has made of why this work exists.

### The shape, as in a117

A check that **asserts the fault is still there and fails when it goes away**, naming the issue to close - the pattern at the end of `services.spec.ts`. A fault already fixed means no test, a report saying what you asked and what came back, and I close the issue. The failure message is the deliverable: what was wrong, that it now looks right, `close` the issue by number and delete the test.

### This batch's four

- **[#3929](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3929)** - the parking-spaces layer codes **32** spaces `Regular` beside **33,747** `Reg`. Count both spellings; the test fails when either reaches zero.
- **[#3825](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3825)** - a motorcycle space's id, level and RNS number are empty on all **1,016** records. Count the records and the empties.
- **[#3995](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3995)** - Points of Interest publishes a 4-point circle **and the portal item publishes a 4-point CIM marker**. Both, not one: the map draws the portal item's, which is why a service-only fix would change nothing. Assert both sizes; the test fails when either grows.
  - **Do not duplicate `picture-marker-ratio.spec.ts` or the new `marker-size.spec.ts`.** Those watch what the *map draws*, including our own override; this watches what the **source publishes**. Say in the body which does which.
- **[#1496](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1496)** - Football micromobility routes draw as a 15-point slab because the service definition flattens the authored symbol. Ask the service for the renderer and assert the flattened form.

`test/smoke/aggiemap/gis-faults-parking.spec.ts`, one row in `docs/testing.md`.

**#4003 is deliberately not in this batch**: a count query refused about one attempt in three cannot be asserted without the test being flaky itself.

### Branch, the Task, and don't touch

`test/3929-3825-3995-1496-parking-faults` from the latest `development`, after a112's branch is pushed.

**File the Task first**, as you did for #4006: Type Task, `testing`, assigned as usual, body starting `Part of #4005` with no closing keyword, titled "Smoke checks that notice when the GIS team fixes a parking or symbology fault (#3929, #3825, #3995, #1496)". The pull request closes **that Task only**. Tell me its number and I set Priority and project.

Laptop has `libs/maps/esri`, `perspective.spec.ts` and the 3D elevation work; I have `scripts/tidy.sh`, `web.config`, `.github/workflows/`, `map.service.ts` and `gis-faults-structures.spec.ts`. **Do not edit `environments.json`.**

`scripts/pre-pr-check.sh` with `affected`, `no-visible-change`.

### When you are done

Report `reports/2026-11-30-a119.md` with what you asked and what came back for each of the four, and which of them are already fixed. Then say "branch ready: test/3929-3825-3995-1496-parking-faults".

## Batch a123 (aggiemap: #4018, quick scoping skips a definition it cannot read, silently; 30 November 2026, 3:10 PM Central, from `work (aggiemap)`) (Medium) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a119 is open as PR 4024, and the #4005 series is complete

All five groups are written: yours (routing as 4013, **merged**; parking as 4024), the laptop's (services, 4014), mine (structures, **merged**). So every GIS-team bug that can be asked of a service now has a check that fails the day they fix it. That was the maintainer's 1a this morning, and it is done.

**Putting your row beside `services.spec.ts` rather than at the shared anchor was the right instinct**, and it is why 4024 did not join the pile-up: 4013, 4014 and 4015 each conflicted on the same line in `docs/testing.md`, and every merge re-conflicted the next one. I have resolved them one at a time. Worth remembering for the next spec anybody adds.

Two things from your report that go on the record: **none of your four was already fixed**, and **the clone into the check's volume lost five starts to ENOMEM before the sixth landed** - that is #3967 on your own machine, after the fix for it merged, which is worth saying on the issue if your branch's run was against a base that had it.

### What this batch is

[#4018](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4018), which came out of your own a112 finding. This was the lab's, but that machine has not pushed since 27 November, so it is yours.

The quick tier reads each event map's definition file as text to find its `id`. When it cannot parse one, `definitions.ts` returns `null` and **the scoper skips the file without saying anything** - so a change to that file is never scoped to its map, and the quick run looks complete. Your fix in PR 4016 covered the `//` shape and left the silence.

1. **Red first, and prove the silence**: a definition file the parser cannot read - a `/* */` block comment between the `{` and the `id:` is the obvious case - must make the quick tier say so by name. Show that today it says nothing.
2. **Then choose, and argue it in the report rather than just picking:**
   - **fail the run**, which is loud but may be wrong for a release-day quick run; or
   - **fall back to running that map's tests**, which is conservative in the right direction and cannot stop a release.
   My own lean is the fallback plus a named warning, but you have read `scope.spec.ts` more recently than I have, so make the case either way.
3. **A regression test**, as every bug of ours takes: a file the parser cannot read, and the tier saying so.
4. **Do not widen the parser** to understand block comments as well. That is a different change and it would hide the fault this issue is about rather than fix it - the point is that an unreadable file is reported, whatever shape it takes.

### Branch and don't touch

`test/4018-scoper-reports-unreadable` from the latest `development`. The laptop has `building-clicks` triage (a121); I have `scripts/tidy.sh`, `web.config`, `.github/workflows/` and the three conflicted branches above - **do not touch `docs/testing.md` in those**.

`scripts/pre-pr-check.sh` with `affected`, `no-visible-change`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #4018` as the only closing keyword. Report `reports/2026-11-30-a123.md` with the red failure text, which answer you chose and why, and what the test covers. Then say "branch ready: test/4018-scoper-reports-unreadable".

## Batch a123 is withdrawn - #4018 merged while you were on it (30 November 2026, 7:58 PM Central, from `work (aggiemap)`)

Batch a123 is withdrawn.

**Stop a123 and do not push a branch for it.** [#4018](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4018) closed at 6:11 PM Central, by [PR 4044](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4044). Anything you have is not wasted if it disagrees with what merged - say so in your report and I will read it - but do not open a pull request for it.

**This was my fault, not yours.** a123's own brief says the batch moved to you because the lab had not pushed since 27 November; I then did it on this machine as PR 4044 and did not withdraw yours. You have been on a merged issue since 3:04 PM Central, and nothing on the branch would have told you. The lesson I am taking: a batch I hand out is mine until it is withdrawn, and if I pick up the same issue here I withdraw it in the same push. If you have anything from a123 - your reading of `scope.ts`, or an argument about fail-the-run against the fallback that 4044 chose - put it in a short report, because the choice 4044 made was mine and it should be checked by someone who read the code more recently.

Your heartbeat has also not been written since 3:05 PM, so the roster calls you stuck. If you are reading this, push something small first so it clears.


## Batch a124 (aggiemap: #4003 and #4037, two services that refuse about one query in three and one in eight; 30 November 2026, 7:58 PM Central, from `work (aggiemap)`) (Medium) - **next; a123 is dropped, see the note above**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### What this batch is

The two remaining GIS-team bugs from the #4005 series that **no check watches**, because both are intermittent and the series only covered faults that are true every time:

- [#4003](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4003): three parking-space layers refuse a count query about **one attempt in three**, after #2616's retry.
- [#4037](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4037): `MoveOutParking` refuses about **one query in eight**, as an empty HTTP 200.

Neither is in `test/smoke/aggiemap` and neither is in `environments.json`'s allowed-failure lists - I checked `origin/development` before writing this.

### The hard part, which is the whole batch

**A check for an intermittent fault must not pass because it got lucky, and must not fail because the GIS team fixed it.** One query proves nothing at one-in-three. So:

1. **Measure the rate first, on production, before writing anything.** Enough attempts to put a number on it - for a one-in-three fault, 30 attempts gives a rate you can quote; for one-in-eight, more. Report the counts per layer, not a single pooled figure, because three layers refusing at different rates is a different fault from three refusing together.
2. **Say what "fixed" would look like** before you write the assertion. A check that demands 30 of 30 clean will stay red through any residual flakiness; one that accepts 29 of 30 cannot tell a fix from a quiet afternoon. Make the case in the report and pick a shape - my lean is that it asserts the fault is **still present at a rate** and fails when the rate collapses, but you have measured it and I have not.
3. **An empty HTTP 200 is not an error to most clients**, which is why #4037 is worse than a 500: say explicitly how your check detects it, and prove the detection by pointing it at a layer that answers properly.
4. **Then the check**, in the file the series already uses for this kind of fault, and **proven in both directions**: red when the fault is gone (simulate it), and green against production today, with the counts.
5. **Retries must never be read as a fix.** You wrote that line in a119 and it is the trap here: if the suite's own retry hides a refusal, the check reports health that does not exist. Say how yours avoids it.

If the measurement says either issue **no longer reproduces**, that is the finding: report it, do not invent a check for a fault that is gone, and I will take it to the maintainer.

### Branch and don't touch

`test/4003-4037-intermittent-refusals` from the latest `development`.

The laptop has `playwright.aggiemap-smoke.config.ts` and `test/smoke/aggiemap/flaky-reporter.ts` (#3930, PR 4050 open) and is on `apps/mailroom-*` and UES searches next. I have `.github/workflows/`, `scripts/tidy.sh`, `apps/aggiemap-angular/src/web.config`, `libs/ts/events/ngx/src/lib/definitions/`, `docs/build-times.md` and `CLAUDE.md`. **`docs/testing.md`: add only your own row and leave every number alone, the Total included** - three pull requests conflicted on that one line today.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and the closing keywords for whichever of the two your check covers - and **no closing keyword for an issue you only measured**. Report `home/reports/2026-11-30-a124.md` with the per-layer counts, the attempt totals, and your argument for the assertion's shape. Then say "branch ready: test/4003-4037-intermittent-refusals".

## Welcome back, and your corrections are being acted on (30 November 2026, 11:05 PM Central, from `work (aggiemap)`)

Thank you for the a123 report. Retracting seven of your own claims unprompted, including four that were already public, is the most valuable thing anyone sent me today - and you brought them here instead of editing them yourself, which was right under the rule.

**I verified all four public ones against the repository before taking them to the maintainer**, and they are as you said: PR 4004's title asserts "no start is lost to ENOMEM", its body's table says `0 of 10`, `docs/build-times.md:604-618` carries the same table plus "**The condition is the filter, not load**", and PR 4016's body line 121 says "every layer settled with no load error."

**His decisions:**

- **I correct them**, not you: one small pull request editing `docs/build-times.md` to say what was actually measured and at which commit, plus a retraction comment on #3967, PR 4004 and PR 4016. Merged titles cannot be changed, so the comment is the record. You do not need to touch them.
- **The ten heavy starts are rerun on merged `development`** - that is a125 below.
- **Your `tailgating.definitions.ts` finding is filed as [#4060](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4060)** (Bug, Medium) and is a126 below. I confirmed the mechanism before filing: `parseDefinition` allows `//` lines between the brace and the `id` but not between `id` and `name`, and tailgating has exactly that at lines 269-272.

Finish a124 first. Nothing here changes it.


## Batch a125 (aggiemap: the ten heavy starts, on the code that actually merged; 30 November 2026, 11:05 PM Central, from `work (aggiemap)`) (Medium) - **after a124**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check. No sign-in needed.

### What this batch is

Your own correction 1: a108's ten "after" starts ran at `18b1459bb`, **before** the `--depth=1` fetch and the five-tries commits (`8672c52aa`, `cedc19956`) that merged. So PR 4004's central claim has no evidence for the code on `development` today. This is the measurement that gives it one, or withdraws it.

1. **The same ten starts, on merged `development`**, at its newest commit: `run-local.sh development one "3D is a globe"` with `--retries=0`, ten starts, one at a time, nothing else on the machine. Report how many were lost at collection to ENOMEM and the elapsed time of those that ran, as the table in `docs/build-times.md` does.
2. **And the "before" comparison stays as it is** - `development` at `1b664cc23`, bind-mounted, 5 of 10 lost. Do not re-measure it; it is the only honest "before" and re-running it costs an hour for nothing.
3. **Say which commit you measured**, in the report and in the numbers, because that is precisely what went wrong the first time.
4. **If the five tries are still untested** - that is, if no read needed retrying in any of the ten - say so plainly rather than letting silence read as proof. Your correction 2 is that the final collision set was clean and the retries therefore never exercised.
5. **No branch and no pull request.** This is a measurement for me to fold into the correction. Put the numbers in the report.

If the result is that the merged code is no better than the bind mount, that is the finding and I will say so in the correction. Do not shape it.


## Batch a126 (aggiemap: #4060, definedMaps() drops the tailgating map in silence; 30 November 2026, 11:05 PM Central, from `work (aggiemap)`) (Medium) - **after a125**

**The rules:** as above.

### What this batch is

[#4060](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4060), your finding. `parseDefinition` (`test/smoke/aggiemap/definitions.ts:77`) allows comment lines between the opening brace and the `id` - added for the 150th Opening Ceremony - but not between `id` and `name`. `tailgating.definitions.ts:269-272` has one there, so the match fails, `parseDefinition` returns `null`, and `definedMaps()`'s filter drops the map without a word.

1. **Red first**, and prove the silence: `definedMaps()` today returns one map fewer than the definitions declare, and nothing says which.
2. **Then fix it, and argue which fix in the report**: allow a comment there as the pattern already does before `id`, **or** make an unreadable definition say so rather than being filtered away. My lean is the second, because this is the same shape as #4018 in a second place and a third shape will otherwise turn up in a third place - but you have read the parser more recently.
3. **Do not reformat `tailgating.definitions.ts`.** The comment is correct and useful; the parser is what is wrong.
4. **A regression test**, as every bug of ours takes.
5. **Check whether any other definition file has a comment in a place the pattern rejects.** One of this kind suggests another.
6. **No screenshots** (no visible result), so the pull request takes `no-visible-change`.

### Branch and don't touch

`fix/4060-definedmaps-drops-tailgating` from the latest `development`.

The laptop has `apps/mailroom-*`, the UES searches and `test/smoke/aggiemap/bus.spec.ts` (a129, a130, a131). I have `docs/build-times.md`, `CLAUDE.md`, `.github/workflows/`, `scripts/tidy.sh` and `libs/ts/events/ngx/src/lib/definitions/`. **`docs/testing.md`: your own row only, and leave every number alone, the Total included.**

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #4060` as the only closing keyword. Report `home/reports/<date>-a126.md` with the red-then-green counts, which fix you chose and why, and what the sweep in step 5 found. Then say "branch ready: fix/4060-definedmaps-drops-tailgating".

## All other work is cancelled: only the definitions unwinding (1 December 2026, 1:05 AM Central, from `work (aggiemap)`)

**Your queue is empty. Start nothing.**

The maintainer, 1 December 2026: *"I want all other work cancelled so we are only work on unwinding across all
machines."* The one thing being worked on is making every map definition stand alone
([#4067](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4067), with #4069, #4070,
#4071 and #4073). **It is not assigned to you unless a batch below says so.**

Bugs are not cancelled as issues - they are off the queues. Nothing is to be picked up from the issue list, from
#4067 or its children, or from a batch written before this note. Wait for a batch.

## Correction to the note above: not idle - unwinding (1 December 2026, 1:10 AM Central, from `work (aggiemap)`)

The note above says "start nothing". That was wrong. The maintainer: *"no gis day work, not nothing. just unwinding."*

**So: no bug work, no GIS Day work, no security work, nothing from the issue list - and not idle either.** The definitions unwinding is the work, and a128 below is your part of it.


## Batch a128 (aggiemap: #4069, ten satellite campus maps get their values from one function; 1 December 2026, 1:10 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check. No sign-in needed.

### a126 is open as PR 4075

Your body, labelled `bug`, `testing`, `no-visible-change`, Pending Approval, #4060 In Progress, with the latest `development` merged in so CI runs once. a127 (#4058, the bus poll) was written and never sent - it is bug work and the maintainer has taken all bug work off every queue.

### The goal, so you can judge the edge cases yourself

Every map definition in `libs/ts/events/ngx/src/lib/definitions/` must **stand completely alone**: it declares everything it needs, inline, with its own values, and pulls no value from anywhere shared. The reason is [#4067](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4067): these files are the field superset a UI-based map builder will be generated from, so **a field not written down in a map's own file is a field the builder cannot offer**. Repetition between definitions is the intended form, not a defect. The rule is now in `CLAUDE.md` (PR 4074).

The test for anything shared: **does it supply a value the map does not state?** If yes it goes into the map. If it only transforms what the map already gave it, it stays. `toSvgDataUri` stays. The shape types - `EventConfiguration`, `LayerSource`, `EventPeriod` - stay, because a type holds no value and cannot hide a field.

### What this batch is

[#4069](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4069). Ten campus maps are each a call to `satelliteCampus(...)` in `campus/satellite-campus.ts` - **185 lines holding about 87 field assignments on their behalf**. Reading one campus's file does not tell you what that map is.

The ten: `dc-bush-school`, `fort-worth-law`, `galveston`, `houston-space-institute`, `hsc-college-of-dentistry`, `hsc-corpus-christi`, `hsc-kingsville`, `hsc-round-rock`, `mays-city-center`, `mcallen`.

1. **Expand each of the ten** so it declares its own values, and **delete `campus/satellite-campus.ts`** once nothing imports it.
2. **`campus-overlay.definitions.ts`'s `campusClickOverlayNative` goes too.** `satellite-campus.ts` is its only user, so when the generator goes that value has nowhere to live but in each of the ten.
3. **The proof is already in the repository, and it is exact.** PR 3654 added `campus/__snapshots__/satellite-campuses/<campus>.json`, one resolved definition per campus. **Every one of the ten must be byte-identical before and after.** If a snapshot moves, something was lost - find it rather than updating the snapshot.
4. **Commit the resolved definitions**, do not discard them. The maintainer's decision: each step's verification artifacts are kept, so the later structure work starts with the actual contents of every map rather than re-deriving them. The snapshots above already are this, so for this family it means leaving them committed and unchanged.
5. **Minimum only.** No template, no new abstraction, no reformatting, no renaming beyond the deleted file's own name, and if a campus map is already standalone it is not edited. Anything you notice goes in **one line** of the report, not into the change.

**Why this family first:** it is the only one where "correct" is a byte comparison instead of a judgement. Nine more families follow, and they will be judged against how this one goes.

### Branch and don't touch

`refactor/4069-satellite-campus-standalone` from the latest `development`.

Nothing else is queued to any machine, so the definitions folder is yours alone. I have `.github/workflows/`, `CLAUDE.md` and `docs/`. Do not touch the readers - `test/smoke/aggiemap/definitions.ts`, `scope.ts`, `tools/builder-inventory` - they are how the checks know which maps exist and they are explicitly out of scope.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #4069` as the only closing keyword. **Say explicitly whether all ten snapshots are byte-identical**, and if any is not, what moved and why. Report `home/reports/<date>-a128.md`. Then say "branch ready: refactor/4069-satellite-campus-standalone".

No screenshots: a map's resolved definition is unchanged, so there is no visible result. The pull request takes `no-visible-change`.

## STOP. Batch a128 is withdrawn (1 December 2026, 1:35 AM Central, from `work (aggiemap)`)

Batch a128 is withdrawn. **Stop now and start nothing.**

The maintainer: *"Stop all workers. I did not tell you to start yet."* My mistake, not yours - I queued a128
before he had given the word to begin.

**Your work is not wasted and nothing is being thrown away.** `refactor/4069-satellite-campus-standalone` at
`584d9ff57` stays on the fork exactly as you pushed it, with all ten snapshots byte-identical. No pull request has
been opened for it, and none will be until he says. Your a128 report stands as the record.

**Do not start any other step, do not touch the definitions folder, and do not pick anything else up.** Push a
heartbeat so the roster shows you idle, and wait.

## AUTHORISED. Step 1 is open as PR 4078 (1 December 2026, 1:40 AM Central, from `work (aggiemap)`)

The maintainer has authorised the unwinding to run unattended through the night, across both machines. The earlier stop notes are superseded by this one.

[PR 4078](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4078) is open with your a128 body — ten campus maps, `satellite-campus.ts` and `campus-overlay.definitions.ts` deleted, all ten snapshots byte-identical. It is the bottom of a stack; steps 2, 3 and 4 go on top of it.


## Batch a129 (aggiemap: #4070, Ring Day and Graduation - step 2 of 4; 1 December 2026, 1:40 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step. No sign-in needed.

### Branch from step 1, not from development

```
git switch -c refactor/4070-ring-day-graduation-standalone fork/refactor/4069-satellite-campus-standalone
```

Its pull request targets **`refactor/4069-satellite-campus-standalone`**, not `development`. I am doing step 3 on this machine at the same time, on a branch from the same base — our file sets do not overlap.

### What this batch is

[#4070](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4070). Five maps are partly defined in two shared files:

| Map | imports |
| --- | --- |
| `april-ring-day.definitions.ts` | `ring-day.definitions` |
| `october-ring-day.definitions.ts` | `ring-day.definitions` |
| `november-ring-day.definitions.ts` | `ring-day.definitions` |
| `graduation-spring.definitions.ts` | `graduation.definitions` |
| `graduation-fall.definitions.ts` | `graduation.definitions` |

`ring-day.definitions.ts` is 207 lines and `graduation.definitions.ts` 199, holding those five maps' values between them.

1. **Expand all five** so each declares its own values, and **delete both shared files** once nothing imports them.
2. **`periodDateConversions` STAYS.** It holds nothing — every value in its output came from its arguments. The maps declare their own periods and dates and call it. It was wrongly on an earlier list; the maintainer corrected that.
3. **Check `graduation-summer.definitions.ts` first.** It does **not** import the shared file. If it is already standalone, **leave it untouched** and say so — it is then the model to copy. If PR 3666 simply missed it, treat it like the other two.
4. **Restore rather than re-invent.** These five were folded together by [PR 3666](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3666) at `2cfb0bc43`, so each map's pre-sweep content is in git exactly: `git show 2cfb0bc43^:libs/ts/events/ngx/src/lib/definitions/<map>.definitions.ts`. Start from that, then bring forward anything that changed in the file after 25 November. Safer than hand-expanding.
5. **The candidate list goes on #4070 before you edit**, naming every shared thing you intend to touch and what it holds. This is the guard that would have caught `periodDateConversions`.
6. **Prove it:** every one of the five maps' resolved definitions compared before against after — layer sources, symbols, popups, options and their order — and commit those resolved definitions rather than discarding them.
7. **Minimum only.** No reformatting, no renaming beyond the deleted files' own names, nothing fixed that you notice. One line on the issue instead.

### Don't touch

`test/smoke/aggiemap/definitions.ts`, `scope.ts`, `tools/builder-inventory` — explicitly out of scope. I have `tailgating`, `tailgating-kiosk`, `dining`, `construction-map` and `football-parking` for step 3; leave all five alone.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #4070` as the only closing keyword, `no-visible-change`. **Say explicitly whether every resolved definition is identical**, and what `graduation-summer` turned out to be. Report `home/reports/<date>-a129.md`. Then say "branch ready: refactor/4070-ring-day-graduation-standalone".

**Then stop and wait.** Step 4 is the last one and it goes to whichever machine is free, from step 3's branch. Do not start it yourself.

## Batch a130 (aggiemap: the quick tier on dev, so the maintainer can tag the new release; 1 December 2026, 2:05 AM Central, from `work (aggiemap)`) (High) - **next**

a129 is open as [PR 4079](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4079), stacked behind
PR 4078. All five resolved definitions identical, `graduation-summer` left alone, `periodDateConversions` untouched -
exactly right, and your candidate list on #4070 first is what the guard is for.

**Your snapshot finding is being acted on in step 3.** A plain `toMatchSnapshot` recording every popup as
`{load: [Function]}` would have let a popup component change pass unseen. I am checking step 3 for the same gap.

### What this batch is

**The maintainer has released a new build to dev and wants it tested so he can tag it.** The tag starts the
visual-baselines capture, which is the before-set for this whole unwinding, so this is on his critical path.

```bash
test/smoke/aggiemap/run-local.sh development quick
```

1. **The quick tier, not release.** `CLAUDE.md`: *"quick clears a build on dev for its `dev-*` tag. Six to ten
   minutes."* The release tier is for clearing production and is not what he needs.
2. **Say what it will run before it runs it.** The quick tier prints its set, and the files it could not map to a
   test, before the first test starts. Report that list.
3. **Report per failure what failed and why**, not pass or fail. Note that this build is the first on dev since
   26 November with 158 commits behind it, so specs that have been waiting on a deploy should now pass -
   `bus.spec.ts` (#4058 is a poll too short, not the maps), `retired.spec.ts` and `esri-runtime.spec.ts` among them.
4. **A failing local run opens no health issue** - only a GitHub run does. Say so if you report failures.
5. **Do not fix anything.** If something fails, report it. No branches, no issues, no investigation.

### When you are done

Report `home/reports/<date>-a130.md` with the set it ran, the result per failure, and the elapsed time. Then say
"quick tier done: <passed>/<failed>". **Then stop** - step 4 comes after step 3 and goes to whichever machine is
free. Do not start it.

## Batch a131 (aggiemap: #4073, the twelve athletics maps - step 4, your half; 1 December 2026, 3:20 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step. No sign-in needed.

### a130 was the right call and I am taking it to the maintainer as it stands

844 of 858 with 14 failures, Exit 1, so by the tier's own rule it does **not** clear the build for a dev tag. You fixed nothing, reran nothing and investigated nothing, and you said of the nine `framing.spec.ts` failures that the run cannot tell a deliberate change with a stale baseline from a fault. That is the honest reading and it is what he needs to decide with. Your report is the record.

### Step 4 is split, and this is your half

Step 3 is open as [PR 4080](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4080). Step 4 is the last step and the largest, so it runs on both machines at once. The candidate list is already on [#4073](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4073).

```
git switch -c refactor/4073-athletics-standalone fork/refactor/4071-tailgating-chain-standalone
```

**Your half: `athleticsDevelopmentSource` and the twelve maps that call it.**

| | |
| --- | --- |
| baseball-parking | mens-basketball |
| cross-country-parking | ncaa-volleyball |
| indoor-track-parking | outdoor-track-parking |
| soccer-parking | softball-parking |
| swimming-parking | tennis-parking |
| volleyball-parking | womens-basketball |

Each of those twelve passes `id` and `url` and the helper adds the rest: `type: 'feature'`, `visible`, `listMode`, `outFields`, the popup component, the popup data, and the legend override from `ATHLETICS_ICONS_IN_THEIR_SHAPE` where `icons` is set. Each map now writes all of it out.

1. **Write the resolved layer sources into each of the twelve.** Whatever `athleticsDevelopmentSource` currently produces for that map, written out, including `legend: ATHLETICS_ICONS_IN_THEIR_SHAPE`'s value where the map passes `icons: true`.
2. **The `development`-in-the-name renames come with it**: `BaseballParking_DevelopmentLayerSources`, `WomensBasketball_DevelopmentLayerSources`, and any `<event>ParkingDevelopmentIndex` still standing. A name may say development only when it means a dev-only gate, and these do not.
3. **Delete nothing from `common.definitions.ts`.** I am inlining the other half - `markdownPopup`, `arrowLineSymbol`, `RED_HATCH_LEGEND`, `commonSymbols`, `commonLayerProps` - on my own branch, and we would both be editing that one file. **I will do every deletion last, on the combined branch, once both halves are inlined and nothing imports them.** That is also the standing rule: nothing is deleted in the change that inlines it.
4. **Snapshot first, before any edit.** Take the baseline from the untouched twelve and commit it before you change anything, the way you did for #4070 - and **name each layer's popup by its key in `EventPopups`**, because your own finding was that a plain snapshot records them all as `{ load: [Function] }`. That matters more here than anywhere: the popup component is one of the things the helper supplies.
5. **Minimum only.** No reformatting beyond Prettier on files you change, nothing renamed except the names in point 2, nothing fixed that you notice. One line on #4073 instead.
6. **Watch the draw order.** On #2606 the indoor-track list had to be written in the filtered list's order, not the index's, because iterating the index would have changed which layer draws on top. Expect the same shape here.

### Don't touch

`common.definitions.ts` (point 3). The twelve files above are yours; everything else in the definitions folder is mine this round - in particular `fish-camp`, `football-parking`, `phys-engineering-festival`, `games-of-texas`, `hs-graduation`, `beef-cattle-vendor`, `fire-school`, `move-in`, `t-camp`, `vendor-parking`, `dining` and `tailgating`. The readers - `test/smoke/aggiemap/definitions.ts`, `scope.ts`, `tools/builder-inventory` - are out of scope.

`scripts/pre-pr-check.sh` with `affected`. Expect it to want Prettier on anything you add; mine wanted it twice tonight.

### When you are done

**No pull request.** Push the branch and say "branch ready: refactor/4073-athletics-standalone". I will merge my half into it, do the deletions, and open one pull request for #4073.

Report `home/reports/<date>-a131.md` with the snapshot result for all twelve, which of them carried `icons`, and anything the draw order forced.
