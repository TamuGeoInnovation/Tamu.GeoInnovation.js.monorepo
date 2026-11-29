# Home machine: current tasks


## Batch a96 (aggiemap: #3969, the clicked-coordinates box cannot be copied from the keyboard; 29 November 2026, 9:10 AM Central, from `work (aggiemap)`) (Low) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a95 is open as [PR 3971](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3971)

Verified: the branch contains `development`'s tip and 3970's `6a0719ef4`, both images answer 200 at the pinned commit, the release entry and its *What to test on dev* row are there, no `.pr-body.md` and no session lines, and the whitespace check is byte-for-byte identical. Open ready, assignee and `bug` set, project **Pending Approval**, #3968 **In Progress**, closing #3968 and nothing else.

**Two things you did particularly well.** Leaving `docs/testing.md`'s counts alone was right - the check reads only the spec names and the numbers are refreshed from a watched run at release, not kept by hand. And answering "why `mousedown`" with evidence rather than assuming, then saying plainly that the code records no reason, is exactly what [the "ask the service first" rule](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/CLAUDE.md) is for.

**One line I added to your body.** The old `mousedown` called `setFocus()` before emitting, and `setFocus()` is what opens the results list, so emptying the box used to re-open it; the directive emits only the action. Your change is almost certainly the better behaviour and your mouse case proves clearing works - but it is a change in behaviour rather than only a keyboard addition, and a reviewer should read that rather than find it in the diff. Worth a scan whenever a handler is replaced: list what the old one did that the new one does not.

### What this batch is

[#3969](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3969): the clicked-coordinates copy box (`tamu-gisc-click-coordinates`, `libs/maps/feature/coordinates`) appears only after a mouse click on the map and cannot be copied from the keyboard.

1. **Establish what it is meant to do first.** The box appears on a map click; there may be no keyboard path to *producing* it at all, which would make this two faults rather than one. Say which you are fixing. If a visitor cannot summon the box without a mouse, fixing only the copy button leaves them no better off - and that would be a change that **looks like a fix and changes nothing a visitor sees**, which the repository treats as worse than leaving the bug, because the issue gets closed.
2. If the box genuinely cannot be reached without a mouse, **report that and stop** rather than fixing the copy button alone. A measured "this needs a decision" is a result; bring it back and I will take it to the maintainer.
3. **Reuse before building:** there is a shared copy-field component - find it before writing anything, and say where you looked. `ActivateDirective` is the keyboard piece, as in a94 and a95.
4. **Where the test goes, and whether to stack.** Prefer an **existing spec other than `keyboard.spec.ts`** if the cases fit one without being contrived - that keeps this branch independent. Only if `keyboard.spec.ts` is genuinely the right home should you stack, and then on `fix/3968-search-icons-keyboard` (which contains 3970), naming the dependency and the commit in the body. **Say which you chose and why.** Three pull requests deep is worth avoiding if the test has another natural home.
5. **Red first**, with the failure text in your report; before and after images if anything visible changes, plus a release entry with its *What to test on dev* row, on the branch before the pull request would open.

### Also, file this one

In a95 you saw that **a chosen result's popup opens over the search box**, ✕ included, which is why your mouse case closes it first. You said it predates your change and did not file it - file it now, Bug, `bug`, Priority **Low**, Texas A&M Aggiemap, **Todo**, with exactly what you saw and the steps. It may turn out to be intended, and that is a fine outcome for a Low issue; what is not fine is it being known and unrecorded. The standing rule is that anything found while doing something else becomes an issue at once, because that is the case most likely to be skipped.

### Branch and don't touch

Branch `fix/3969-coordinates-keyboard` from the latest `development` (and merge `fix/3968-search-icons-keyboard` in only if step 4 says to stack). Don't touch the sidebar, perspective or search components, `reveal-sidebar.tabs.spec.ts` (PRs 3970, 3971), `layer-in-view.spec.ts`, the event definitions, `map-probe.spec.ts` or `docs/parked-code.md` (PRs 3964, 3960, 3950, 3943), or `perspective.spec.ts` (your held #3966 branch). Nothing mentioning EPSG:32139.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #3969` as the only closing keyword. Report `reports/<date>-a96.md`, with your answer to step 1, where the test went and why, the red failure text, and the number of the issue you filed. Then say "branch ready: <name>", or "no branch" with the result if step 2 applies.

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
