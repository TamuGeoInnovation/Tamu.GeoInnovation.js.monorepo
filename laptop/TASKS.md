# Laptop: current tasks


## Batch a114 (aggiemap: #2397, production's nightly times out drawing parking maps; 30 November 2026, 11:15 AM Central, from `work (aggiemap)`) (Medium) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a111 is open as PR 4001, and your portal-item finding changed what we are asking the GIS team

Everything of yours is in: a109 as the two answers on #3966, a111 as [PR 4001](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4001). The three screenshot links all resolve, which I checked before opening it.

**The finding that mattered most today was not the fix.** You read the probe and found the map draws the **portal item's** CIM marker, also size 4, not the service's `esriSMS` - so a change written against the service alone would have changed nothing on screen. That is [#2500](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2500)'s trap exactly, and [#3995](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3995) now asks the GIS team for both places with your table in it. Also right: `minimumMarkerSize` doing nothing once a published marker is big enough, so their fix lands without waiting for ours to come out.

### What this batch is

[#2397](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2397): production's nightly smoke times out drawing several parking maps on GitHub's runners. **This was the lab's batch a110; the lab has not pushed since 27 November, so it is yours.**

**The nightly changed yesterday** ([PR 3982](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3982) and [3984](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3984), both merged): four shards per environment, a 40-minute global timeout per shard, where before one job ran everything. So read the issue against today's workflow before anything else.

1. **Say which timeout actually bit**: the per-test timeout, the job's, or the suite's global one. Quote today's values from `aggiemap-smoke.yml` and the Playwright config - the issue predates the shards.
2. **Measure the named parking maps on production from this machine**, three runs each, and give the draw times against the per-test timeout. This is not a GitHub runner, so say that plainly and give the comparison you can: how much headroom there is here, and therefore whether a runner a few times slower would still fail.
3. **Then one of three answers, named as such:** fixed by the shards (close, with the numbers); still a real risk (which map, what margin - leave it open with the measurement on it); or a map genuinely too slow for any sane timeout, which is a fault in that map and gets its own issue.
4. **No code change** unless answer 3 is "still a real risk" and the remedy is obviously a per-test timeout on those tests rather than a bigger global one.
5. **One thing to use, not to fix:** your own a109 finding means two runs from one checkout can delete each other's traces. If you need runs at once, give each its own `--output` folder, and do not edit `run-local.sh` - home is changing it for #3967.

### Branch and don't touch

`fix/2397-parking-draw-timeouts` **only if step 4 calls for a change**; otherwise no branch and one issue comment. Home has `test/smoke/aggiemap/run-local.sh`, `docs/build-times.md` and the past-event work in `libs/ts/events`; I have `scripts/tidy.sh` and `apps/aggiemap-angular/src/web.config`. **Nothing in `.github/workflows/`** - read it, do not change it.

If you do branch: `scripts/pre-pr-check.sh` with `affected`, `.pr-body.md` not committed, `Closes #2397` as the only closing keyword, `no-visible-change`.

### When you are done

Report `reports/2026-11-30-a114.md` with today's timeout values, your three-run numbers per map, and which of the three answers it is. Then say "branch ready: fix/2397-parking-draw-timeouts" or "no branch", and what you commented on the issue.
