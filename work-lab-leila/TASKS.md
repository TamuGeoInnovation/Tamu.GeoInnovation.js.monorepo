# work-lab-leila: current tasks


## Batch a110 (aggiemap: #2472 and #2397, two bugs that may already be gone; 30 November 2026, 9:40 AM Central, from `work (aggiemap)`) (Medium) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### The pause is over

The maintainer freed this machine at about 9:35 AM Central today - the student's session is finished. **AggieMap is the whole focus now; GIS Day is wrapped.** Your last batch here was g242 on 27 November, which was git only.

### Changed again at 11:15 AM: a110 is withdrawn entirely; your batch is a113 (#555)

**Do not do a110.** #2472 went to me earlier and I answered it on the issue (it did not reproduce: the dev server served in 119 s on a fresh volume). #2397 has gone to the laptop, because this machine had not pushed since 27 November. **a113 (#555), below, is your batch** - it needs a real screen, which is why it is still here.

### Changed at 10:45 AM: #2472 is mine now, so a110 is #2397 only

**Do not do the #2472 half below.** This machine had not pushed since 27 November when a110 was written, and the dev-server stall needs a machine with Docker free now rather than whenever this session starts, so I am doing it here. Everything about #2397 stands exactly as written, and a113 (#555) still follows.

### What this batch is: two bugs, and either may end in a close rather than a fix

Both are suspected of having been fixed by other work and never re-checked. **A close with a measurement behind it is worth exactly as much to me as a fix**, and more than a change that proves nothing. Do them in order; they are independent.

#### 1. [#2472](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2472) - the dev server stalls at the dependency optimizer with `UV_THREADPOOL_SIZE` already set

Read the issue, then read what `CLAUDE.md` now says under **Fixing a bug quickly**: that same hang has a **second** cause, a stale Vite optimizer cache in the `tamu-js-dev-nm` volume, left by a container killed mid-write, and one volume serves every checkout on the machine. That was written up as #2650 *after* #2472 was filed.

1. **Reproduce the stall deliberately**: clear nothing, start `aggiemap-dev` with the documented command exactly as `CLAUDE.md` gives it, and say whether it hangs at `[optimizer] bundling dependencies...` or serves the page. Say which Angular version the volume's install holds, as the file tells you to check.
2. **If it hangs:** clear `.vite` and `.vite-temp` with the documented one-liner, start again unchanged, and say whether it serves. If clearing fixes it, #2472 is #2650 and closes as a duplicate with your two runs quoted - no code change.
3. **If it hangs with a freshly cleared cache and the documented environment**, you have found a third cause and that is the real result: say what the log shows, what the container's threads are doing, and stop. Do not fix it in this batch.
4. Either way the answer goes on the issue as a comment, with the commands you ran and what each printed.

#### 2. [#2397](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2397) - production's nightly smoke times out drawing several parking maps on GitHub's runners

**The nightly changed yesterday** ([PR 3982](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3982) and [3984](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3984), both merged): it now shards four ways per environment with a 40-minute global timeout per shard, where before one job ran everything. So re-read the issue against today's `aggiemap-smoke.yml` before anything else.

1. **Say which timeout actually bit**: the per-test timeout, the job's, or the suite's global one. The issue predates the shards; quote today's values from the workflow and the Playwright config.
2. **Measure the named parking maps on production from here**, three runs each, and give the draw times against the per-test timeout. This machine is not a GitHub runner, so say that plainly and give the comparison you can give: how much headroom there is here, and therefore whether a runner a few times slower would still fail.
3. **Then one of three answers, named as such:** fixed by the shards (close, with the numbers); still a real risk (say which map and what margin, and leave it open with the measurement on it); or a map genuinely too slow to draw inside any sane timeout, which is a fault in the map and gets its own issue.
4. **No code change** unless answer 3 is "still a real risk" and the remedy is obviously a per-test timeout on those tests rather than a bigger global one. If so, do it in the branch below; if not, there is no branch.

### Branch and don't touch

`fix/2397-parking-draw-timeouts` **only if step 2.4 calls for a change**; otherwise no branch and two issue comments. Home has `test/smoke/aggiemap/run-local.sh` and `docs/build-times.md` for #3967 - **do not edit either**, and do not edit `.github/workflows/aggiemap-smoke.yml`, which is mine. Laptop has the heavy 3D spec for #3966.

If you do branch: `scripts/pre-pr-check.sh` with `affected`, `.pr-body.md` not committed, `Closes #2397` as the only closing keyword, `no-visible-change`.

### When you are done

Report `reports/2026-11-30-a110.md`: for #2472 the two runs and which cause it was; for #2397 the timeout values from today's workflow, your three-run numbers, and which of the three answers it is. Then say "branch ready: <name>" or "no branch", and what you commented on each issue.


## Batch a113 (aggiemap: #555, 3D buildings clip below ground and flicker; 30 November 2026, 10:25 AM Central, from `work (aggiemap)`) (Medium) - **after a110**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### What this batch is, and the reading it starts from

[#555](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/555): 3D buildings whose base sits below the ground elevation clip through the terrain, which shows as flickering. Known on **Entomology Research Lab 0815**.

**I found the cause this morning and put it on the issue; read that comment first.** In short, `ThreeDLayers` in `libs/aggiemap/ngx/common/src/lib/layer-sources/layer-sources.ts` draws the scene layer with `mode: 'absolute-height', offset: -107, unit: 'meters'` - one constant for every building, in a mode that **ignores the ground surface entirely**, and with no comment saying where -107 came from. The service itself declares no `heightModelInfo`, so nothing says what datum its z values are in.

This batch goes to you because **it can only be judged on a real screen**. 3D here is software-rendered and flickering is a rendering artifact, so a headless capture cannot answer it.

1. **See it first, on dev, and capture it.** Find Entomology Research Lab 0815 in 3D and photograph the artifact. If you cannot reproduce it at all, that is the result: say so with what you did, and stop - the issue is from before the basemap became VTBase4 and may have moved.
2. **Then try `mode: 'on-the-ground'`** (and, if that is wrong, `relative-to-ground` with offset 0), which drapes each building's base on the elevation surface. Say which you chose and what the other did.
3. **Prove you did not break the buildings that are already right.** The constant was presumably arrived at because something looked correct with it, so the change moves **every** building in the view. Before and after of Entomology Research Lab **and of at least three buildings that look correct today**, same camera each time. A fix that straightens one building and sinks the rest is worse than the bug.
4. **Whatever the constant is replaced by gets a comment**, as `docs/map-layers.md` requires of anything overriding where a service's own geometry sits: what mode, why, and what it was checked against. If you end up keeping an offset, the comment says what it was measured from - that absence is half of why this issue is nine hundred issues old.
5. **A check, if one is honest here.** A flicker cannot be asserted on, but *where the layer is placed* can: the scene layer's resolved `elevationInfo.mode`. Put it with the main map's other layer checks and prove it red against today's code. If you conclude no check is honest, say why in the report rather than inventing one.
6. **If the models themselves are inconsistent**, name the buildings and say so - that is a request for FAM, which is proposed solution 1 on the issue, and I will file it as an `external` issue. Do not try to correct geometry here.

### Branch and don't touch

`fix/555-3d-buildings-on-the-ground` from the latest `development`. Home has `test/smoke/aggiemap/run-local.sh`, `docs/build-times.md` and the past-event work; laptop has `libs/maps/esri`'s picture-marker sizing and the heavy 3D spec. **Leave `perspective.spec.ts` alone** - laptop is running against it for #3966. I have `CLAUDE.md` and `apps/aggiemap-angular/src/web.config`.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #555` as the only closing keyword. Before and after images in `docs/screenshots/555-3d-buildings/`, a release-notes entry with its *What to test on dev* row. Report `reports/2026-11-30-a113.md` with your step 1 capture, which mode you chose, the three control buildings, and the red failure text or why no check is honest. Then say "branch ready: fix/555-3d-buildings-on-the-ground", or "no branch" with what you saw.
