# Home machine: current tasks


## Batch a92 (aggiemap: the 3D heavy smoke test is flaky, two named causes; 29 November 2026, 7:10 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

**Your a91 answers.** Your finding is confirmed and it was good work: I asked the service myself and `Hosted/VTBase4/VectorTileServer` reports `tileInfo.spatialReference { wkid: 102100, latestWkid: 3857 }`, 23 levels. The EPSG:32139 premise behind both issues ended on 24 November.

**Question 1: neither A nor C, and here is why.** I ran `perspective.spec.ts` alone on deployed dev myself (`dev-2026-11-26`, `one` tier): **1 flaky, 1 skipped, 2 passed, 12.9 min, Exit 0.** The heavy test did not pass first time - it failed twice and passed on the second retry - so the condition in your option A was not met and neither issue is being closed on it. Both now carry the full re-measurement ([#1889](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1889#issuecomment-7254855528), [#1732](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1732#issuecomment-7254859023)), and whether they close is the maintainer's call, with the evidence in front of him. **Option B was right to raise and right to decline**: don't ask him to unhide the browser pane for this. Your Docker comparison was the correct substitute and you were right that a hidden pane's timings are worthless - good instinct, and good that you closed the tab rather than measuring anyway.

**Question 2: don't do it, and it is bigger than one comment.** There are **29 mentions of EPSG:32139 in 19 files**, including the one you found. Two are release notes and must never change. That is mine, not yours: my own `gh issue create` was refused by this session's permission classifier, so it is with the maintainer, drafted. Don't file it and don't fix it - a sweep of 17 files from two directions at once is how we get a conflict.

### What this batch is

Your run and mine both hit it: the heavy test `3D is a globe with its 3D buildings on every campus basemap offered here` is **flaky on deployed dev**, and a flaky test gets an issue and a fix the same day, proven by running it many times before and after (CLAUDE.md, #3506). Two causes, both from my run's output, neither of them the application:

1. **A click that lands and then blocks on a navigation that never settles.** `perspective.spec.ts:180` timed out at 30 s choosing "Aggieland raster, June 2026". Playwright's own call log shows `performing click action` then `click action done` then `waiting for scheduled navigations to finish` until the timeout. The basemap item is a `div role="button"` - there should be nothing to navigate. **Find what schedules a navigation when a basemap is chosen before deciding where the fix goes.** If the application pushes a route or a query change on basemap selection, that is worth knowing in its own right and may be the real bug; if it is only Playwright's auto-wait being pessimistic, the fix is in the test. Say which, with evidence, before changing either.
2. **Playwright's artifact writing failed in the container** on the first retry: `ENOENT ... /work/test-results/.playwright-artifacts-4/traces/<name>-retry1-recording1.trace`, twice more for the trace and the zip. Four workers writing one artifacts directory is the obvious suspect. This one may belong to `run-local.sh` or the Playwright config rather than the spec.

### Why it is High

A 30-second timeout per basemap, multiplied across a full tier and its retries, is a live candidate for the nightly run being **cancelled at the two-hour job limit 28 times since #1716 closed on 18 October - 42 scheduled runs, not one success**. This test's own comment already records the same shape of problem: waiting for that button took 45 minutes of a release run on dev, three timeouts of 15 (#2822). I am looking at the two-hour question separately; don't take it on. Fix the flake.

### How it is proven

- **Before:** run the heavy test alone on deployed dev **ten times** and report how many attempts failed and with which of the two errors. `test/smoke/aggiemap/run-local.sh development one "3D is a globe"`. That is the "before", and it cannot be taken after the fix.
- **After:** the same ten runs, with the counts. A fix that takes it from 2-in-3 attempts failing to 0-in-10 is the claim; anything less, say so plainly rather than rounding it up.
- Put both tables in the report. If cause 1 turns out to be the application scheduling a navigation, that needs its own red-first test too.

### Its own issue

File it yourself as you did for #3962, with every field: Bug, `bug` and `testing`, assignee `danielgoldbergtamu`, Priority **High**, project **Texas A&M Aggiemap**, Status In Progress. Say in the body that it was found by two independent runs on 29 November, and name both errors.

### Branch and don't touch

Branch `fix/<issue>-perspective-heavy-flake` from the latest `development`. `test/smoke/aggiemap/perspective.spec.ts` is yours for this batch; nothing open touches it. Don't touch `layer-in-view.spec.ts`, the event definitions, `map-probe.spec.ts` or `docs/parked-code.md` - PRs 3964, 3960, 3950 and 3943 are open on them. Don't touch any file mentioning EPSG:32139.

A smoke-suite change is not a bug-fix-scoped check: run `scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #<issue>`. Report `reports/<date>-a92.md`, with the two ten-run tables and your answer on cause 1. Then say "branch ready: <name>".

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
