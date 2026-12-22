# Tasks for work-lab-leila

Written by the AggieMap director (work computer). Do only what is here, then report and stop.

---

## Batch g1 (geoservices: is this machine ready for the C# repository? 21 December 2026, 11:30 PM Central, from `work (geoservices)`) (Medium)

**Read-only. Install nothing, change nothing, ask nothing.** The maintainer decided tonight (C#MonoRepo
[#1150](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/1150), "1c") to set up the
laptop, the lab and home to work on `TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo`. First we need to know what
each machine already has. **After L19.** Do not stop or pause the release run for this; it takes a minute once you are free.

1. Fetch the check (it isn't merged yet; it's on the pull request's branch) into your scratch folder, not a checkout:

   ```bash
   gh api "repos/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/contents/_RepoConfig/DevelopmentSetup/Test-MachineReady.ps1?ref=machine-setup-1150" -H "Accept: application/vnd.github.raw" > "<scratch>/Test-MachineReady.ps1"
   ```

2. Run it from Windows PowerShell, with `C:\TAMU` (or wherever your clones live) as the search root, and keep its whole output:

   ```bash
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File "<scratch>\Test-MachineReady.ps1" -SearchRoot C:\TAMU > "<scratch>/ready.txt" 2>&1
   ```

3. Write `work-lab-leila/reports/2026-12-21-g1.md` with: the machine name, the whole output, and the free space on the drive you
   would clone to. Push it as `work-lab-leila: g1 - READY for code <yes/no>, local run <yes/no>`.

**Expected:** the DevLan lines (`Dev database ...`) say MISSING until the maintainer imports the DevLan VPN profile on
this machine and connects; that is his step, not yours. Do not install the missing items either: Build Tools, IIS
Express and OpenVPN need an administrator, so they are his too. Report what the check says and stop.

---

## Batch L19 - stop L18, then the release tier on the new build

**Stop the L18 run now.** A dev build is going out as this is written, from `31609eef9`, so the build L18 is
testing is being replaced underneath it. Its result would describe a build that is no longer anywhere. Not your
error and nothing was wrong with the run - the maintainer merged the ArcGIS fix and started a build, which is the
right call.

Say in your report how far L18 got and what it had found by then, in case anything in it is worth keeping.

### 1. Wait for the new build

Dev currently serves **`main-QX4NTP2Y.js`** (`7505d34ab`). When the main chunk's name changes, the new build is up.
Poll about once a minute, as in L17, and **not with `curl` from Git Bash**.

Then confirm the commit from dev's console banner, as you did for L17: it should name **`31609eef9`**. Report both
the new chunk name and the banner's commit.

### 2. Release tier on dev

`test/smoke/aggiemap/run-local.sh development release`

About 35 minutes. **This is the run that clears the build for production**, so it matters that it is read
carefully.

### 3. What is different about this build

It is `7505d34ab` plus one commit: the ArcGIS runtime version fix (#4269, merged tonight). So compared with the
build L17 and L18 saw:

- `ESRI_RUNTIME_VERSION` and the map component's stylesheet now say **5.2.13**, matching the installed package.
- The theme stylesheet **and its fonts** are now fetched from `js.arcgis.com/5.2.13/` instead of `5.2.9`.

**`esri-runtime.spec.ts` should now pass on dev**, and it is the one check whose result changed by design. Before
this build it was failing on both environments, because the constant had moved ahead of what was deployed. Say
explicitly whether it passes.

The two stylesheets are believed byte-identical, so nothing should look different. **If anything about the maps'
appearance has changed - fonts, widget styling, icons - that is the finding**, and it means the two releases'
assets are not identical after all.

### 4. What to report

The three known lists diffed **by test name** against L15 (#4214 framing ~49, #4248 refusals ~69, #4211), then
everything else.

**Anything in "everything else" is the finding.** Between the 21 December release build and this one there are
eleven dependency upgrades and two version strings, and nothing else of ours.

Call out, as in L18, the things L17 could not reach: popups and their fields, search and its sources, directions,
legends, bus routes, lot links.

### 5. Report

`work-lab-leila/reports/<date>-<n>.md`, then say "work report ready: <file>". Then stop.

---

## Not in this batch

- Do not refresh the framing baselines.
- Do not fix anything you find.
- Do not tag anything. The `dev-*` tag is the maintainer's call once this run is read.
- Do not open or close a health issue.
