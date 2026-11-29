# Home machine: current tasks


## Batch a97 (aggiemap: #3972, a result's popup covers the search box; 29 November 2026, 9:35 AM Central, from `work (aggiemap)`) (Low) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a96 was the right answer

**No branch was the correct outcome and you reached it the right way:** you measured rather than reasoned, you found that `immediate-click` is the box's only source, and you checked the keyboard against the map surface itself instead of assuming. I verified the code half independently - `click-coordinates.component.ts` builds its stream from `viewEvent(view, 'immediate-click')` and nothing else - and your conclusion holds. The measurement and the three options are now on [#3969](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3969#issuecomment-7257864008) and the decision is with the maintainer, with your option A as the recommendation.

Stopping at step 2 rather than shipping a copy button is the whole point of that step. A fix that closes an issue and changes nothing a visitor sees costs more than the bug, because the bug stops being visible.

For when it comes back: the shared copy component is `libs/ui-kits/ngx/interactions/clipboard` (`copy.component.ts`), not a `copy-field` - worth knowing before you search for it again.

**#3972 is filed correctly** (Bug, `bug`, assignee, Aggiemap, Todo), and it is this batch.

### What this batch is

[#3972](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3972): a chosen search result's popup opens over the search box and hides its ✕. You saw it while proving a95's mouse case, and it predates that change.

**Establish whether it is intended before touching anything.** This one may well be by design, and that is an acceptable answer - the popup is the thing the visitor just asked for, and covering the box it was typed into is a defensible layout choice. So:

1. **Measure what it covers, and where.** Desktop at 1280 x 720 and the phone viewport (`PHONE_VIEWPORT`, 375 x 812, from `test/smoke/aggiemap/fixtures.ts` - not Playwright's iPhone 13, which is 390 and would tell you something different). Record what is hidden at each: the whole box, the ✕ only, the text. A result chosen on a phone may be a different story from a desktop.
2. **Look for a reason in the code.** Is the overlap deliberate - a stacking order, an anchored position, a documented decision - or incidental? Say which, naming the file. The repository's standing instruction is that an override or a layout choice with a reason beside it is a deliberate act and an undocumented one is indistinguishable from an oversight.
3. **Then one of three results**, and say plainly which:
   - **Intended:** report it, no branch, and I will put it to the maintainer to close as not planned. Put what you found on the issue either way.
   - **A fault with a small fix:** fix it, red first, before and after images, release entry with its *What to test on dev* row.
   - **A fault whose fix is a layout change of real size:** report it with the options and stop. Do not redesign the popup.
4. **Do not widen it.** If you find other things the popup covers, file them; don't fix them here.

### Branch and don't touch

If there is a branch, `fix/3972-popup-covers-search` from the latest `development`. `libs/maps/feature/popup` is in flight only for `reveal-sidebar.tabs.spec.ts` (PR 3970) - leave that file alone and you need not stack. Don't touch the sidebar, perspective or search components, `layer-in-view.spec.ts`, the event definitions, `map-probe.spec.ts`, `docs/parked-code.md` or `keyboard.spec.ts` (PRs 3943, 3950, 3960, 3964, 3970, 3971), or `perspective.spec.ts` (your held #3966 branch). Nothing mentioning EPSG:32139.

`scripts/pre-pr-check.sh` with `affected`.

### After this, the queue is empty, and that is the point

#3972 is the last unclaimed AggieMap bug that is actionable here: every other open one is `external` (the GIS team's data), `needs-maintainer` (the maintainer's decision), waiting on one of the six decisions in front of him, or in files an open pull request already touches. Seven pull requests are with him.

**So if a97 ends in "report, no branch", say so and stop.** Don't look for more work, don't widen #3972, and don't start anything that is not a bug - the maintainer's standing instruction is that we are driving the issue list to zero, not adding to it. I will have something when a decision comes back or a merge frees a file.

### When you are done

If there is a branch: `.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #3972` as the only closing keyword. Either way, report `reports/<date>-a97.md`, with the two viewport measurements, the answer to step 2, and which of step 3's results it is. Then say "branch ready: <name>", or "no branch" with the result.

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
