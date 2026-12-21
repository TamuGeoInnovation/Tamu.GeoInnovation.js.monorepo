# work-lab-leila: current tasks

## Batch L15 (aggiemap: watch for the next dev build, then the release tier again; 21 December 2026, from `work (aggiemap)`) (High)

**Same as L14, on the next build.** The maintainer is merging PR 4253, rebuilding dev and re-running the tests
before he releases. You watch for that build and start yourself; nobody will tell you it has landed.

### 1. Wait for the build, and prove it by the gallery

L14's build is already deployed, so "the maps look right" proves nothing this time. The new thing in this build is
PR 4253 (#4229): the basemap gallery offers **Aggieland light**.

- **Carries it**: `/map/d/settings` on dev lists "Aggieland light" second, directly under Aggieland, with the three
  dated raster entries below it.
- **Does not**: Aggieland, then the rasters, with no light entry - what is deployed as this is written.

Count the entry rather than eyeballing the panel. Check every few minutes; don't hammer it.

**Also confirm what L14's build already had, so a rebuild from the wrong commit cannot slip through**: Visitor
Parking opens on the light basemap at zoom 16 and Muster at 15.

### 2. Take a GIS reading immediately before you start

#4248 is Urgent and was still live at 1:53 PM - BusinessParking 0/8, MapInfo/1 1/8, MapInfo/4 3/8, TAMU_Basemap/6
3/8, with ADA and TS_Main answering every time. Take the same reading again, the same way, and write it down. It is
what makes this run's failures attributable, and it is also the only evidence anybody has of whether the outage is
easing.

Take it; do not let it decide whether to run.

### 3. Run the release tier

```bash
test/smoke/aggiemap/run-local.sh development release
```

The release tier, not quick: this is the build going to production.

### 4. Report in three lists, and say what changed since L14

L14 was 1,083 passed, 120 failed, 1 flaky, 106 skipped - 49 from #4214's lowered zooms, 69 from #4248, 2 from
#4211. So:

1. **#4214's framing failures.** Expect the same 49, including the two `layer-in-view` cases pinned in `OPENS_AT`
   that you filed as #4251. **If the count differs from 49, say so and name the difference** - that is the signal
   that something moved.
2. **#4248's refusals.** Count them and name the services. Compare with L14's 69.
3. **Everything else.** The only list anybody acts on. #4211's two are known. Anything beyond them is new, and gets
   an issue the moment you see it.

Say plainly at the end whether the only failures are the two expected kinds plus #4211. That sentence is what the
maintainer releases on.

### What not to do

- Don't tag. The `dev-*` tag is his, after he reads your report.
- Don't refresh the framing baseline; that comes after the production deploy, from production.
- Don't open or close a health issue.
- Don't fix anything you find.

### When it finishes

`work-lab-leila/reports/<yyyy-mm-dd>-<n>.md`, then "work report ready: <file>", with the elapsed time, the GIS
reading, the three lists and that closing sentence.
