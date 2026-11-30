# Laptop: current tasks


## Batch a115 (aggiemap: #2397's remnant, the indoor-track pair's poll; 30 November 2026, 11:40 AM Central, from `work (aggiemap)`) (Medium) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### Both of your questions are answered, and the third point became an issue

**Q1: A, as you recommended** - that is this batch, below.

**Q2: A, filed.** [#4003](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4003), `bug` + `external`, Medium: the three layers by name, one attempt in three failing after #2616's retry, and the point that it sits beside #2702 - two services refusing the same kind of query. Your wording of the failure is in it verbatim.

**Your point 3 needed more than a comment: #1716 is closed.** So the capacity finding is now [#4002](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4002), `bug` + `testing`, **High** - all 8 shards hitting the 2,400 s global timeout, the per-shard 62/72/89/41, the 264 production heavy tests that never start, and `maintenance-parking` and `service-loading` not running on any shard. The numbers are on #1716 too, for whoever reads it. **That issue is not yours yet**; it wants a heavy-only timed run before anybody picks a number, and I may take it here.

Two things of yours worth repeating: reading the HTML reports **because** the jobs now fail instead of being cancelled, and refusing to accept #2397's premise - the parking maps have five times the headroom they were accused of lacking.

### What this batch is

The one real remnant of [#2397](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2397): `layer-order.spec.ts`'s **indoor track pair** waits 90 s for the map to settle, and on the runner last night it failed **7 of 9 attempts**, while its two passes took **87 and 89 s**. A check whose passes land within 3 seconds of its limit is a check that will fail on any slower night, and it costs the run its whole 90 s each time it does.

1. **Raise that pair's `waitForMapDrawn` to 150 s, with `test.setTimeout` to match.** Only that pair: nothing else in the spec changes, and no other spec's poll moves.
2. **Prove it the way you proposed:** 9 attempts at 4 workers before and 9 after, on production, from this machine. Both counts in the report and in the body. Your own before figures were 0 of 9 failures at one worker (29 to 38 s) and 3 of 9 at six workers, so say which worker count each number came from - the comparison is worthless without it.
3. **Say what it costs when it passes**, not only that it passes: a longer poll is only free if the map really settles earlier. Give the drawn times from the 9 "after" attempts.
4. **If 150 s does not make it pass at 4 workers**, stop and report that: the answer is then #4002's, not a bigger number here.
5. **No screenshots** (no visible result), so the pull request takes `no-visible-change`.

### Branch and don't touch

`fix/2397-indoor-track-poll` from the latest `development`. Home has `test/smoke/aggiemap/run-local.sh`, `docs/build-times.md` and `libs/ts/events`; I have `scripts/tidy.sh`, `apps/aggiemap-angular/src/web.config` and anything in `.github/workflows/`. Do not touch `heavy.spec.ts` or `perspective.spec.ts`.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #2397` as the only closing keyword. Report `reports/2026-11-30-a115.md` with the two counts of nine, the worker count for each, and the drawn times. Then say "branch ready: fix/2397-indoor-track-poll".
