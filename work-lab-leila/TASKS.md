# Tasks for work-lab-leila

Written by the AggieMap director (work computer). Do only what is here, then report and stop.

---

## Batch L17 - watch for the dependency build, then the quick tier on dev

A dev build is going out now from `7505d34ab`. It carries **eleven changes and nothing else**: the eight Dependabot
upgrades merged tonight (Angular 22.3.3, Nx 24.1.1, ArcGIS 5.2.13, Calcite 5.2.2, Prettier 3.10.3,
Playwright 1.66.0, the API images, the GitHub Actions bumps) and three security fixes (parse5, probe-image-size,
tedious). **No application change of ours.**

### 1. Watch for it, by the bundle hash

The upgrades change nothing a person can see, so there is no feature to look for - which is why this needs the
bundle. Fetch `https://dev.aggiemap.tamu.edu/` and read the main chunk's name out of the HTML:

- **It is `main-DBSXLAS3.js` now**, read at 9:15 PM Central. That is the 21 December release build.
- When it becomes **anything else**, a different build is being served. An Angular and ArcGIS upgrade cannot
  produce the same content hash, so this is proof rather than inference.

Poll about once a minute. Note the time in US Central when it changes, and the new name.

**Do not use `curl` from Git Bash for this.** It cannot reach `*.tamu.edu` on these machines - an outdated CA
bundle - and it returns empty rather than failing loudly, which reads exactly like "no new build yet" forever. I
made that mistake an hour ago. Use node, or a Playwright page, or your browser tools.

### 2. Then the quick tier on dev

`test/smoke/aggiemap/run-local.sh development quick`

Say what it will run before it starts, as the suite prints its set.

### 3. What this run is actually asking

**Not the failure count.** It will be large for two reasons that have nothing to do with these upgrades:
the framing baselines are stale (expect about 49) and #4248 is still refusing (expect 70 or so).

The question is: **do the maps draw at all?** This is the first time ArcGIS 5.2.13 and Angular 22.3.3 have rendered
a map - every check so far built the applications without ever drawing one, which is exactly the combination where
a build succeeds and the map comes up blank. A bad upgrade fails *everything*, not forty-nine things.

So report, in this order:

1. **Did maps draw?** How many maps loaded and reported ready at all, against how many were opened.
2. The three lists as usual (#4214, #4248, #4211), diffed by test name against L15, not by count.
3. **Anything else** - and for this run, anything in "everything else" is the finding, because nothing of ours
   changed. A new failure here is an upgrade's fault until shown otherwise.

### 4. Report

`work-lab-leila/reports/<date>-<n>.md`, then say "work report ready: <file>". Then stop.

---

## Not in this batch

- Do not refresh the framing baselines (#4251 is tied to that, and it is the maintainer's call).
- Do not fix anything you find, and do not open or close a health issue.
- Do not compact the Docker image.
