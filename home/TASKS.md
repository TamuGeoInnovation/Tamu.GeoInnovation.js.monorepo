# Home machine: current tasks


## Batch a90 (aggiemap: #1267, the map probe's `ready` is often never true; 29 November 2026, 5:15 AM Central, from `work (aggiemap)`) (Medium) - **after g246**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

**Your a89 answers:** Question 1, **A** - and done for you, so do not repeat it. The [harness comment on #3907](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3907#issuecomment-7253434486) now builds its phone from `{ width: 375, height: 812 }`, the suite's own `PHONE_VIEWPORT` from `test/smoke/aggiemap/fixtures.ts`, with three lines above it saying why and naming the Family Weekend case. Your branch is [PR 3964](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3964), open with every field set.

**#3907 is now waiting on four owner answers, not on measurement**, so nothing more is queued against it. The four and their numbers are recorded on it.

[#1267](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1267): `window.__tamuGiscMapProbe.ready` was observed never becoming true within 80 seconds on most maps, on **both** environments, while the maps themselves painted in 6 to 13 seconds. It is the signal the smoke suite waits on, and a wait built on it has already produced two wrong conclusions. The paint check from #1259 avoids it deliberately, which is a workaround.

### What to establish, in this order

1. **Measure it first, on production, before changing anything.** For `/map`, `/campus/galveston`, `/campus/mcallen` and `/campus/dc-bush-school`, poll the probe every second for 90 seconds and record, per map: when `ready` turns true (or that it never does), when the view first painted, and **the state of every layer at the end** - which layers are still not settled, and whether each is one of `environments.json`'s tolerated failures. The issue's three hypotheses are in its body; answer each with the numbers rather than by reading the code alone.
2. **Then read `libs/maps/esri`'s probe** and say which condition is unmet, naming the file and line.
3. **Decide what `ready` should mean** and put the recommendation in your report with its cost: the issue asks whether it should mean "the view has drawn" rather than "every layer settled". If the answer changes what callers get, list every caller first, as you did for g245's 19 routes - `git grep -n '__tamuGiscMapProbe' -- test tools libs` - and say what each would see.
4. **Red first:** add to `map-probe.spec.ts` a case for a map with a failing layer and one for a map whose layers arrive in several batches, both of which must reach `ready`. Prove them red against the current implementation, with the failure text in your report, before the fix.
5. **Do not change the paint check** (#1259) in this batch, and do not remove its comment: if the fix makes it unnecessary, say so in the report and file it rather than doing it here.

### Branch and don't touch

Branch `fix/1267-probe-ready` from the latest `development`. Don't touch `test/smoke/aggiemap/layer-in-view.spec.ts` or the event definitions (PRs 3960 and 3964 are open on them), or `docs/parked-code.md` (PR 3943).

A probe change is a shared-library change, so this one is **not** a bug-fix-scoped check: run `scripts/pre-pr-check.sh` with `affected`, not a project list.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #1267`. Report `reports/<date>-a90.md`, with the measurement table from step 1, the caller list if step 3 needs one, and the red failure text. Then say "branch ready: <name>".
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
