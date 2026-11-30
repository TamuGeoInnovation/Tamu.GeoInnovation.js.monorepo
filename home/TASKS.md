# Home machine: current tasks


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
