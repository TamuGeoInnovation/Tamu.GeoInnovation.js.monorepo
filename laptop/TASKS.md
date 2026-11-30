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


## Batch a116 (aggiemap: #555, 3D buildings clip below ground and flicker; 30 November 2026, 11:50 AM Central, from `work (aggiemap)`) (Medium) - **after a115**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### What this batch is, and the reading it starts from

[#555](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/555): 3D buildings whose base sits below the ground elevation clip through the terrain, which shows as flickering. Known on **Entomology Research Lab 0815**.

**I found the cause this morning and put it on the issue; read that comment first.** In short, `ThreeDLayers` in `libs/aggiemap/ngx/common/src/lib/layer-sources/layer-sources.ts` draws the scene layer with `mode: 'absolute-height', offset: -107, unit: 'meters'` - one constant for every building, in a mode that **ignores the ground surface entirely**, and with no comment saying where -107 came from. The service itself declares no `heightModelInfo`, so nothing says what datum its z values are in.

This was the lab's a113 and has moved to you: a student is using that machine again, and this batch goes to a listener because **it can only be judged on a real screen**. 3D here is software-rendered and flickering is a rendering artifact, so a headless capture cannot answer it.

1. **See it first, on dev, and capture it.** Find Entomology Research Lab 0815 in 3D and photograph the artifact. If you cannot reproduce it at all, that is the result: say so with what you did, and stop - the issue is from before the basemap became VTBase4 and may have moved.
2. **Then try `mode: 'on-the-ground'`** (and, if that is wrong, `relative-to-ground` with offset 0), which drapes each building's base on the elevation surface. Say which you chose and what the other did.
3. **Prove you did not break the buildings that are already right.** The constant was presumably arrived at because something looked correct with it, so the change moves **every** building in the view. Before and after of Entomology Research Lab **and of at least three buildings that look correct today**, same camera each time. A fix that straightens one building and sinks the rest is worse than the bug.
4. **Whatever the constant is replaced by gets a comment**, as `docs/map-layers.md` requires of anything overriding where a service's own geometry sits: what mode, why, and what it was checked against. If you end up keeping an offset, the comment says what it was measured from - that absence is half of why this issue is nine hundred issues old.
5. **A check, if one is honest here.** A flicker cannot be asserted on, but *where the layer is placed* can: the scene layer's resolved `elevationInfo.mode`. Put it with the main map's other layer checks and prove it red against today's code. If you conclude no check is honest, say why in the report rather than inventing one.
6. **If the models themselves are inconsistent**, name the buildings and say so - that is a request for FAM, which is proposed solution 1 on the issue, and I will file it as an `external` issue. Do not try to correct geometry here.

### Branch and don't touch

`fix/555-3d-buildings-on-the-ground` from the latest `development`, after a115's branch is pushed. Home has `test/smoke/aggiemap/run-local.sh`, `docs/build-times.md` and `libs/ts/events`. **Leave `perspective.spec.ts` and `layer-order.spec.ts` alone** - the second is a115's. I have `scripts/tidy.sh`, `apps/aggiemap-angular/src/web.config` and `.github/workflows/`.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #555` as the only closing keyword. Before and after images in `docs/screenshots/555-3d-buildings/`, a release-notes entry with its *What to test on dev* row. Report `reports/2026-11-30-a116.md` with your step 1 capture, which mode you chose, the three control buildings, and the red failure text or why no check is honest. Then say "branch ready: fix/555-3d-buildings-on-the-ground", or "no branch" with what you saw.
