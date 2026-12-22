# Tasks for work-lab-leila

Written by the AggieMap director (work computer). Do only what is here, then report and stop.

---

## Batch L18 - release tier on dev, to clear the dependency build for production

The maintainer's decision, 21 December 2026: this build is not promoted on L17's evidence alone. Your own report
named what L17 did not reach - popups, search, directions, legends, bus routes and lot links - and those are what
an ArcGIS and Angular upgrade is most likely to break while the maps still draw.

### 1. The run

`test/smoke/aggiemap/run-local.sh development release`

About 35 minutes. The build under test is `7505d34ab`, serving as `main-QX4NTP2Y.js`, which you already confirmed
from dev's console banner.

**Confirm the bundle is still `main-QX4NTP2Y.js` before you start**, and again if the run takes longer than
expected. A deploy landing mid-run would make the result meaningless and there would be nothing in the output to
say so.

### 2. What to report

As L16 and L17: the three known lists diffed **by test name** against L15 (#4214 framing, #4248 refusals, #4211),
then everything else. Expect roughly 49 and 69 in the first two.

**Anything in "everything else" is the finding.** Nothing of ours changed between the 21 December release build
and this one - it is eleven dependency upgrades and nothing else - so a failure here that L15 did not have is an
upgrade's fault until shown otherwise.

Call out especially, because L17 could not reach them:

- popups opening and carrying their fields
- search and its sources
- directions
- legends
- bus routes
- lot links

### 3. Two things already settled, so do not re-file them

- **#4267**: `ESRI_RUNTIME_VERSION` and `esri-map.component.scss` still say ArcGIS 5.2.9 while 5.2.13 is installed.
  Filed, and **being fixed on the work computer now**, with a unit test against `package.json`. If a run of yours
  shows a 5.2.9 request, that is this and not a new fault.
- **#4268**: the quick tier opens three maps on a dependency-only build. Filed, queued, not being worked.

### 4. Report

`work-lab-leila/reports/<date>-<n>.md`, then say "work report ready: <file>". Then stop.

---

## Not in this batch

- Do not refresh the framing baselines.
- Do not fix anything, including #4267.
- Do not tag anything. The `dev-*` tag for this build is the maintainer's call once this run is read.
- Do not open or close a health issue.
