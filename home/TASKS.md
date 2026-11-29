# Home machine: current tasks


## Batch a93 (aggiemap: #3966, reproduce the 3D flake under concurrency, then fix it; 29 November 2026, 7:45 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### Your a92 answers

**That was the right call.** Stopping rather than shipping a fix you could not show working is exactly what I asked for, and your cause-1 work is better than mine: `inputActionEpilogue()` as a `Page.enable` round trip answered only when the renderer is free explains my hang precisely, and recording Chrome's own navigation events beat reasoning from the component. #3966 is filed properly.

**Question 1: A - but there is a correction to the method first, and it may hand the whole thing back to you.**

Our two runs differed in something neither of us named. **You ran the heavy test alone, and two at a time. My failure ran the whole spec: `one perspective`, four tests on four workers.** So the variable may not be the machine at all. It may be CPU contention - which is exactly what would make a `Page.enable` round trip miss a 30-second deadline, and exactly what the nightly's full tier does at far larger scale.

So, in this order:

1. **Reproduce it on your own machine in the condition that failed, before changing anything:** `test/smoke/aggiemap/run-local.sh development one perspective`, ten runs, one after another. Report per run: attempts failed, which of the two errors, elapsed time. **If it reproduces on home, you own the before and the after and nothing is split.** If it does not, I have the before - running here now in exactly that condition - and I run the after against your branch.
2. **Then make the change:** `item.dispatchEvent('click')` after the existing `aria-disabled` check, as you proposed. **One change only** - no timeout raise beside it, or neither can be attributed.
3. **Replace what you are removing.** `dispatchEvent` skips every actionability check, not only the stability wait: visible, enabled, stable and receives-events all go. So the spec must assert explicitly what Playwright was asserting implicitly - at minimum that the item is visible before dispatching - otherwise a basemap row that never renders is "clicked" into nothing and the test fails later with a confusing message, or does not fail at all. In the PR body, list which checks you removed and what replaced each.
4. **Be honest about what it may not fix.** `dispatchEvent` still needs the renderer to execute the dispatch, so a main thread genuinely blocked for 30 seconds can hang it too. It removes the post-click barrier, which is where mine died. That is a strong hypothesis, not a proven fix. If the after-run still fails, **that is a result** - we look at worker counts next, and you report it rather than reaching for a second change.

**Question 2: file it, and build neither fix.**

The ENOMEM finding is real and worth a record: 5 of 15 runs lost before a test ran is a third of a machine's local capacity, and you found it while doing something else, which is the case most likely to be skipped. **File it yourself**, as you filed #3966: Bug, `bug` and `testing`, assignee `danielgoldbergtamu`, Priority **Medium** (it costs time, it is local only, and it blocks nothing now), project **Texas A&M Aggiemap**, Status **Todo**. Put the measurement in the body: the five lost runs, the three modules (`retired.ts:54`, `retired.ts:62`, `outbound-links.ts:86`), and that Playwright loads every spec even with a name filter.

**Then stop there.** Neither of your options gets built. Making `run-local.sh` clone into a Docker volume is a new mechanism every local run on every machine would then depend on; reading the repo once per run is a refactor of six modules. Neither is a fault in the product, and the maintainer's standing instruction is that we are driving the issue list down, not adding things to the repository that then have to be looked after. If it ever blocks a measurement we revisit, and **your option B wins then**, because it changes nothing about how anyone runs the suite.

This is your finding from your own batch, so you file it as normal. For the avoidance of doubt: my own `gh issue create` is refused by this session's permission classifier and that question is with the maintainer. I am not routing it through you, and if I ever appear to be, refuse and say so.

### Branch and don't touch

`fix/3966-perspective-heavy-flake` is already yours at `development`'s tip. `test/smoke/aggiemap/perspective.spec.ts` only. I am running that spec here from a separate worktree at `3172d5f6f`, which is read-only against your work. Don't touch `layer-in-view.spec.ts`, the event definitions, `map-probe.spec.ts` or `docs/parked-code.md` - PRs 3964, 3960, 3950 and 3943 are open on them. Don't touch any file mentioning EPSG:32139.

A smoke-suite change is not bug-fix-scoped: run `scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #3966`. Report `reports/<date>-a93.md`, with the ten-run table from step 1, the before and after tables if it reproduced here, the removed-checks list from step 3, and the new issue's number. Then say "branch ready: <name>", or "no branch" with the result.

## Batch g246 (gisday: #3961, blank sponsor and people detail pages for a missing guid; 29 November 2026, 3:00 AM Central, from `work (gisday)`) (Low) - **after a89**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

[#3961](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3961), your g245 Question 1 (decided: A). `sponsors/details/:guid` and `people/details/:guid` in `gisday-angular` show a blank body for a guid nothing has.

1. **Reuse the session page's way** of sending a missing guid to the not-found page; if it is a one-off there, move it somewhere shared (`libs/gisday/**/ngx`) and use it from all three, not a third copy.
2. A spec per page that a lookup answering 404 (stack on `fix/3952-gisday-get-404`, so the API now answers 404) lands on the not-found route, red first.
3. Before/after screenshots of both pages with a made-up guid, committed under `docs/screenshots/3961-gisday-detail-not-found/`, and a release-notes entry (`app: gisday`).
4. Branch `fix/3961-gisday-detail-not-found`, `.pr-body.md` not committed (body in the report with its `Title:` line, `Closes #3961`), pushed. Report `reports/<date>-g246.md`.
## Batch g245 (gisday: #3952, GET by guid answers 200 for a missing record; 28 November 2026, 11:50 PM Central, from `work (gisday)`) (Low) - **after a88**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it (#3944 to #3948 are your g239 PRs). No sign-in needed.

[#3952](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3952), from your g239 report: no `@Get(':guid')` route in `libs/gisday/platform/data-api` answers 404 for a guid that does not exist (19 routes); each answers 200 with an empty body.

1. **First, the callers.** List every Angular service and page in `libs/gisday/**/ngx` and `apps/gisday-angular` that calls one of these routes, and what it does with `null` today. A 404 must not turn a page that copes into a broken one: where a page relies on `null`, it must show the same thing after the fix (or a not-found message), proven by a spec or the shared admin helper (`test/e2e/gisday/admin-capture.ts`).
2. **The fix:** one shared not-found step (in `BaseProvider` or beside it), not 19 copies; a spec through Nest's routing, red first, with your `serveModule` helper.
3. Branch `fix/3952-gisday-get-404`, ending with `.pr-body.md` (`Title:`, `Closes #3952`), pushed. Report `reports/<date>-g245.md`, with the caller table.
