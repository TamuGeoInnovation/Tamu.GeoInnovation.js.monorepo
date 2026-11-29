# Home machine: current tasks


## Batch a91 (aggiemap: #1889 and #1732, the dev vector basemap in 3D; 29 November 2026, 5:55 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

**Your a90 answers: Question 1, A** - no branch, PR 3950 closes #1267, and nothing else is needed. **Question 2, A** - the paint check stays as it is, and your reasoning is the record: `ready` is true at 5 to 7 seconds while `/map` draws until 25 to 31, so a check that answers "has this drawn" must not wait on `ready`. I have put your whole measurement on [#1267](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1267#issuecomment-7254491290), including that the two tests cannot be proven red and why, so the closure is explained rather than silent.

**a90 should not have been queued, and that is mine, not yours.** PR 3950 - your own a86 branch - was already open and closing #1267 while I wrote the batch. I read the issue's Status as "fields are set" when In Progress meant "someone has it". `DIRECTOR.md` now carries the check that catches it: read what every open pull request closes before writing any batch. You lost a batch proving work already done; sorry.

### The two issues, which are probably one cause

[#1889](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1889) (going **into** 3D) and [#1732](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1732) (coming **back** to 2D) are both only slow on development's vector tile basemap, and both plausibly for the same reason: that basemap is EPSG:32139 and the 3D scene is not, so `EsriMapService.setView()` detaches the outgoing view and rebuilds every layer view on the incoming one. Measured so far:

| | Raster basemap | Dev's vector basemap |
| --- | --- | --- |
| Into 3D (`perspective.spec.ts:92`, alone, one worker) | 2.0 min | **5.5 min** |
| Back to 2D (local server, smoke browser) | 0.6-0.8 s | **3.3-3.9 s** |

#1889 is also a standing cause of first-attempt failures in the release tier - three runs out of three, always the vector basemap - so it feeds [#1716](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1716) rather than being a separate flake. And it is a visitor's wait, not only a test's.

### What to do, in this order

1. **Measure both on the deployed development site in a real browser, before touching anything** - this has never been done; both numbers above are a local server or the work machine. Record, for the main map on each basemap offered there: click to 3D drawn, and click back to 2D drawn, three times each. If the deployed numbers are nothing like the table, say so and stop for a decision rather than fixing the local one.
2. **Find where the time goes**, with the browser's own measurements rather than by reading the code: the spatial-reference change, the rebuilt layer views, or the tile fetches. Name the three costs with numbers. The comments in `setView()` say why the views are detached (a hidden 2D view choked on the 3D-only buildings layer and blanked the canvas), so whatever you propose has to survive that.
3. **Say whether one change fixes both** before writing it. If it does, one branch and one issue closing the other as a duplicate is wrong - close neither early; put the finding in your report and I will decide which closes which. If it is two causes, two branches.
4. **Red first, with a limit.** A check on the time from the click to a drawn 2D map, and one for 3D, each failing on today's code with its measured number in the failure text. `perspective.spec.ts` is where 3D already lives.
5. If the honest answer is "this is ArcGIS 5.0.19 reprojecting, and we cannot make it fast", **that is a result** - report it with the numbers and do not force a fix. A measured "not ours" is worth as much as a branch.

### Branch and don't touch

Branch from the latest `development`. `libs/maps/esri` is a shared library, so run `scripts/pre-pr-check.sh` with `affected`, not a project list. Don't touch `test/smoke/aggiemap/layer-in-view.spec.ts`, the event definitions, `libs/maps/esri/src/lib/services/map/map-probe.spec.ts` or `docs/parked-code.md` - PRs 3964, 3960, 3950 and 3943 are open on them.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and the right `Closes #`. Report `reports/<date>-a91.md`, with the deployed measurements from step 1, the three costs from step 2, and your answer to step 3. Then say "branch ready: <name>", or "no branch" with the result.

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
