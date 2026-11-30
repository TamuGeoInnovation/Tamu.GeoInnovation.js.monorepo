# Laptop: current tasks


## Batch a109 (aggiemap: #3966, the 3D heavy smoke test is flaky on dev; 30 November 2026, 9:30 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### Both of your branches are merged

a103 went in as [PR 3990](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3990) and a107 as [3991](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3991); #2492 and #3986 are closed. Your a107 measurement became [#3992](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3992) for the GIS team, labelled `external`, with your table in it - **1,021 of 1,987 structures unnamed, and 0 of them carrying any alternative name field**. The last row is what makes it a request rather than something we could work around, and it is the row that only exists because you checked the other five fields instead of renaming to the first one that looked plausible.

You were idle from 10:16 PM to this morning. That was mine, not yours: nothing wrote you a batch.

### What this batch is

[#3966](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3966): the 3D heavy smoke test is flaky on dev - a basemap click waits on a navigation that never comes, and the trace fails to save.

**Home has already looked at this and could not reproduce it** (batch a92: 16 of 16 heavy executions passed first time, alone and two at a time). Its report `home/reports/2026-11-29-a92.md` on this branch names the cause it did find by reading: **Playwright's auto-wait on a click that it treats as a navigation, against a slow software-rendered 3D scene**. So this is not "find the flake"; it is "make the click not depend on a navigation that is not happening", plus the trace.

1. **Read home's a92 report first** and say in your own report which of its findings you confirmed and which you could not. Do not re-run its 16 executions; that question is answered.
2. **Find the click** in the heavy spec and say, from Playwright's own documentation or behaviour, why it waits. If it is the auto-wait, the remedy is the one the API gives for a click that does not navigate - not a longer timeout, and not a `waitForTimeout`. A sleep that makes a flake pass is not a fix and will be sent back.
3. **The trace failing to save is a second fault** and may have a different cause (a run killed at its global timeout writes no trace). Say which it is. If it is the timeout, note that the nightly now shards four ways per environment with a 40-minute global timeout ([PR 3982](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3982), merged), so re-read the issue against today's workflow before fixing anything about it.
4. **Prove it red first.** A flake cannot be proven red by one run: run the test as it is **twenty times on dev** and give the count, then twenty times with your change, and give that count. Both numbers go in the report and in the pull request body. If the before count is 20 of 20 passing on this machine too, then nobody can reproduce it here and the honest result is a report saying so, with what you would need to catch it - **not a speculative change**.
5. **No screenshots**: this is a test fix with no visible result, so the pull request takes the `no-visible-change` label.

### Branch and don't touch

`fix/3966-heavy-3d-flake` from the latest `development`. Home has #3967 and is changing `test/smoke/aggiemap/run-local.sh` - **leave that script and `docs/build-times.md` alone**, and if you need a run from a volume clone, do it by hand rather than editing the runner. I have `CLAUDE.md`. Nothing in `.github/workflows/`.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #3966` as the only closing keyword. Report `reports/2026-11-30-a109.md` with the two counts out of twenty, your step 2 answer, and your step 3 answer. Then say "branch ready: fix/3966-heavy-3d-flake", or "no branch" with the counts if nothing reproduces here.
