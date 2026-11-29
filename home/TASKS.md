# Home machine: current tasks


## Batch a95 (aggiemap: #3968, the search box's icons cannot be reached by keyboard; 29 November 2026, 8:45 AM Central, from `work (aggiemap)`) (Low) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a94 is open as [PR 3970](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3970)

Good work, and it verified cleanly: the branch contains `development`'s tip, both images answer 200 at the pinned commit, the `docs/testing.md` row and the release entry with its *What to test on dev* row are both there, no `.pr-body.md` and no session lines, and the whitespace check shows no ending drift. Open ready, not a draft, assignee and `bug` set, project **Pending Approval**, #2535 moved to **In Progress**, and it closes #2535 and nothing else.

**One thing I changed in your body**, so you know for next time: your heading **"Found and filed rather than fixed:"** sat directly above `#3968`. GitHub reads a closing keyword followed by an issue number *anywhere* in a body, so that risked closing #3968 on merge. It now reads "Found during the audit and filed for later, outside this change:". Worth a glance whenever a body lists issues you are **not** fixing - the words "fixed", "closed" and "resolved" are the ones to keep away from a number.

Your audit table is the reason this batch exists, which is the point of writing one down.

### What this batch is

[#3968](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3968): the search box's clear and search icons are `<i (mousedown)>` in `libs/ui-kits/ngx/search`, so neither can be reached by Tab or activated by a keyboard. The box can still be cleared by selecting the text and deleting it, so this is Low, not a visitor who is stuck - but it is the same defect your audit found on the tabs, in a shared library used by more than the main map.

1. **Check who else uses it first.** `libs/ui-kits/ngx/search` is shared. List the callers and say in the body what each gets, as you did for g245's routes. A change to a search box that several apps embed is not a one-map change.
2. **`mousedown` is not `click`, and that may be deliberate.** Find out why before replacing it: a `mousedown` handler on a clear icon is sometimes there to beat the input's blur. If that is the reason, the fix has to keep it working for the mouse while adding the keyboard, and the body should say so. If there is no reason, say that too.
3. **Reuse `ActivateDirective`** (`libs/ui-kits/ngx/interactions/keyboard`), as a94 did, unless step 2 shows it cannot serve - in which case extend it rather than writing a second thing, and say what you added.
4. **Red first, stacked on a94.** `test/smoke/aggiemap/keyboard.spec.ts` is on `fix/2535-keyboard-reachable` and has not merged, so **merge that branch into this one** and add the cases there - don't wait for 3970 and don't start a second keyboard spec. Say in the body that it is stacked on 3970 and on which commit. Prove the new cases red before the fix, with the failure text in your report.
5. **Before and after images** - a focus ring where there was none is visible - to `docs/screenshots/<slug>/`, plus a release entry in `docs/releases/unreleased/` with its *What to test on dev* row, on the branch before the pull request would open.
6. **Not #3969 in this batch.** It would touch `keyboard.spec.ts` too and the two branches would conflict on it. It is next.

### Branch and don't touch

Branch `fix/3968-search-icons-keyboard` from the latest `development`, then merge `fix/2535-keyboard-reachable` into it. Don't touch the sidebar or perspective components, or `reveal-sidebar.tabs.spec.ts` (PR 3970), `layer-in-view.spec.ts`, the event definitions, `map-probe.spec.ts` or `docs/parked-code.md` (PRs 3964, 3960, 3950, 3943), or `perspective.spec.ts` (your held #3966 branch). Nothing mentioning EPSG:32139.

A shared library and a smoke spec mean `scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #3968` - and no closing keyword anywhere near another number. Report `reports/<date>-a95.md`, with the caller list from step 1, the answer to step 2, the red failure text, and the dependency on 3970 named. Then say "branch ready: <name>".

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
