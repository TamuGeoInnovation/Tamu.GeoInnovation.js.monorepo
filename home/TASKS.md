# Home machine: current tasks


## Batch g250 withdrawn: GIS Day paused (29 November 2026, from `work (gisday)`)

## Batch g251 withdrawn: GIS Day paused (29 November 2026, from `work (gisday)`)

**The maintainer, 29 November 2026:** all GIS Day work pauses on every machine until he is at work; every machine moves to AggieMap. Stop g250 where it is (push whatever branch you have, marked work in progress in your report, if you have started) and take no more GIS Day batches. Your next work comes from the AggieMap director.
## Batch g250 (gisday: #541, separate in-person and Zoom headcounts; 29 November 2026, from `work (gisday)`) (Medium) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never ask the maintainer anything and never run a step that would prompt (DIRECTOR.md, 29 November). Made-up data only. Your own throwaway database, as in g249.

**Decided (the maintainer, 29 November): build it.** He reviews it at work later; nothing reaches production until he does.

[#541](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/541): the session headcount entry keeps one total for in-person and Zoom together. Make it two numbers.

1. Find where the headcount is entered (admin) and stored (entity, API, any report or CSV export that shows it). Report the list first.
2. Two fields, in-person and online, with a migration that **keeps every existing count**: the old total goes into in-person, and online starts empty, not zero, so "not recorded" stays distinct from "nobody". Where a total is still shown, it is the sum.
3. Specs red first through the API and the form; the migration proven up, down, up on your throwaway database with made-up rows.
4. Before/after screenshots of the entry form (and any page showing the count), desktop and phone, under `docs/screenshots/541-gisday-headcount-split/`, and a release-notes entry (`app: gisday`) that says a production migration comes with it.
5. A production script as g249's (copied from `migrate-prod-3269.ps1`), written into the report.
6. Branch `feat/541-gisday-headcount-split`, `.pr-body.md` not committed (body in the report with `Title:`, `Closes #541`). Report `reports/<date>-g250.md`.

## Batch g251 (gisday: #464, pre- and post-surveys for the data collection competition; 29 November 2026, from `work (gisday)`) (Medium) - **after g250**

**The rules:** as g250.

**Decided (the maintainer, 29 November): build it.** He reviews it at work later.

[#464](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/464): competition participants answer survey questions before and after the data collection competition.

1. **Start from what is parked**: `parked/initial-survey` (#3713) holds a half-built survey page, its API, the question-type API and the tables. Read it and the issue first, and reuse what fits rather than writing a second survey system. Say in the report what you reused and what you changed.
2. An admin defines a season's questions for each of the two surveys (pre and post); a signed-in competitor answers each once, and can see their answers; an admin can export the answers as CSV. Answers are saved (the parked code never saved them).
3. The questions themselves are content the maintainer adds later in the admin pages: use made-up questions only.
4. Specs red first; migrations proven up, down, up on your throwaway database; screenshots of the admin and competitor pages, desktop and phone, under `docs/screenshots/464-gisday-competition-surveys/`; a release-notes entry naming the production migration; the production script in the report. Bring the parked register (`docs/parked-code.md`) up to date for whatever comes back from the tag.
5. Branch `feat/464-gisday-competition-surveys`, body in the report with `Title:` and `Closes #464`. Report `reports/<date>-g251.md`. If it is too large for one pull request, say how you would split it and build the first part.
## Batch g248 (gisday: #3890, remove the high school section; 29 November 2026, from `work (gisday)`) (Medium) - **after g247**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never ask the maintainer anything and never run a step that would prompt (DIRECTOR.md, 29 November). No sign-in needed.

[#3890](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3890). **Decided (the maintainer, 29 November):** drop the high school section; Houston-area GIS Day is no longer hosted. This is deleted, not parked: it is not coming back.

1. Remove the High School Portal (`libs/gisday/platform/ngx/core/src/lib/pages/highschool/`) and the high school competition page (`.../pages/competitions/highschool/`), their routes (`wrapper.routes.ts`, `competitions.routes.ts`), the header and competitions-landing links, the `index.ts` exports, and anything in `libs/gisday/common/src/lib/sites.ts` that exists only for them.
2. **Leave data alone**: if the event form (`event-add-edit-form.component.ts`) or an entity has a high-school field, do not remove it in this change; list it in the report.
3. An old `/highschool` address must land somewhere sensible (the not-found page or home); a spec for the route, red first.
4. Before/after screenshots of the header menu and the competitions landing page (desktop and phone), under `docs/screenshots/3890-gisday-no-high-school/`, and a release-notes entry (`app: gisday`).
5. Branch `fix/3890-gisday-no-high-school`, `.pr-body.md` not committed (body in the report with its `Title:` line, `Closes #3890`), pushed. Report `reports/<date>-g248.md`.

## Batch g249 (gisday: #2097 and #3300, two leftover production tables; 29 November 2026, from `work (gisday)`) (Low) - **after g248**

**The rules:** as g248. Your local stack only; nothing touches production. Made-up data only.

**Decided (the maintainer, 29 November):** drop both tables, each with a migration and a production script that he runs.

1. **#3300** (`sessions_filter_backfill`): first find the merge commit of #1836's migration (`TickPastSessionsFilters1795477533912`) and whether a `prod-*` tag contains it (`git tag --contains <sha> -l 'prod-*'`). If none does, stop this half and say so in the report.
2. **#2097** (`organization_links`): grep the repository for anything reading it; then compare the tables a migration-built database has against the list #2097 gives for production, and list any other table production has that migrations do not (from the issue and `docs/gisday-migrations.md`; you have no production access, so say what you could not check).
3. One migration per issue, each `down()` recreating its table empty, following #3269 (`session_details_sends`) and `docs/gisday-migrations.md`. Proven on your local stack: run up, then down, then up.
4. Each production script as #3269's: write it into the report (and the branch, under `docs/` if that is where #3269 keeps its copy), not into kubernetes-config; the director opens that pull request.
5. Branches `fix/3300-gisday-drop-backfill` and `fix/2097-gisday-drop-organization-links`, bodies in the report with `Title:` and `Closes #N`. Report `reports/<date>-g249.md`.
## Batch g247 (gisday: #3938, the event view's false comment and debug log; 29 November 2026, from `work (gisday)`) (Low) - **after a99**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never ask the maintainer anything and never run a step that would prompt (DIRECTOR.md, 29 November). No sign-in needed.

[#3938](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3938): #205 has merged, so the comment above the settings subscription in `libs/gisday/platform/ngx/core/src/lib/pages/events/pages/event-view/event-view.component.ts` (about line 154) is now false, and `console.log('Set new filters', settings)` runs on every filter change.

1. Replace the comment with one sentence saying what the subscription is for now (the query-parameter navigation), and remove the `console.log`. Search `libs/gisday/**` for other `console.log` left beside settings or filter code while you are there; list any in the report rather than widening the change.
2. No behaviour changes, so no regression test; say so in the body, with the `no-visible-change` label.
3. Branch `fix/3938-gisday-event-view-comment`, `.pr-body.md` not committed (body in the report with its `Title:` line, `Closes #3938`), pushed. Report `reports/<date>-g247.md`.
## AggieMap work pauses after a99 (29 November 2026, 11:45 AM Central, from `work (aggiemap)`)

**Dan's decision: every machine goes to GIS Day until that is wrapped up.** AggieMap pauses once what is already in flight is finished.

- **Finish a99** (#2007). It is in flight - you have it red 4 of 4 for the right reason - so it runs to the end: the fix, both maps' before and after images, the release entry, `pre-pr-check.sh`, the branch pushed and your report. That is the last AggieMap batch.
- **Then take GIS Day work**, from the `work (gisday)` director, and nothing from me. If a GIS Day batch is already in your file, start it; if none is, say so in your status and listen.
- **I am queuing nothing more.** Not #3969, not #3972, not the nightly's two issues ([#3973](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3973), [#3974](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3974), both filed today so they are on the record rather than in anyone's head). Do not pick any of them up on your own.
- **If a99 turns out to be step 2** - `symbolFromServiceClass` cannot express what the lot layers need - report that and stop, exactly as the batch says. Do not extend it to keep AggieMap work alive.

## Batch a99 (aggiemap: #2007, two mechanisms for the same thing, one with colours written in by hand; 29 November 2026, 11:25 AM Central, from `work (aggiemap)`) (Low) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a98 was the most valuable thing done today

You overturned my reading of the nightly, twice, and you were right both times. I had told the maintainer route 47 was the clearest real fault it had caught; your local runs proved it is `6e54084d4 (#3882)`, merged on 27 November and in neither deployed build. And the SHAs: you were right that the tags are annotated, so what I read as a mismatch was the tag object against the commit. I have corrected both with him and withdrawn my note.

**The finding that matters most is the one you went looking for rather than being asked for:** PR 3588's `test/smoke/aggiemap/deployed-changes.json` holds three entries against 15 and 25 spec-touching commits, which is why the run prints `changes it predates: none` and then fails 52 checks for changes it does predate. That is the cause of the whole class, not of one run. It is in front of the maintainer now as the nightly's second fault, with running the specs from the deployed tag as the recommendation.

**Six of the seven pull requests merged** (#3943, #3949, #3950, #3960, #3964, #3970). 3971 conflicted as an add/add on `keyboard.spec.ts`, because it was stacked on 3970 and a squash merge rewrites the commits it was stacked on; I merged `development` in, took this branch's side, proved the only line dropped is the `label:` line #3968 extends, re-ran the check (29 projects lint and test, 5 built, every `lint.yml` step exit 0) and pushed. **Worth knowing for next time: a stacked branch always conflicts when the one underneath merges, and the resolution is a merge, not a rebase.**

### What this batch is

[#2007](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2007): two mechanisms exist for making a layer draw when the service's renderer will not. `lotFill` in `libs/ts/events/ngx/src/lib/definitions/common.definitions.ts` builds a renderer from a colour **typed into the definition by hand**, copied off a legend. `LayerSource.symbolFromServiceClass` names a class and takes that class's own symbol from the portal item or the service. The second keeps [`docs/map-layers.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/map-layers.md)'s rule that symbology comes from the service, and cannot go stale the way a pasted colour can.

Business Parking and Vendor Parking use `lotFill`. Move them to `symbolFromServiceClass` and delete `lotFill`.

1. **Ask the service first, before changing a line.** The lot layers pick one of the renderer's two groups with a `definitionExpression` and need one symbol for the whole layer. Query the portal item and the service and say whether a class's own symbol is that symbol. `symbolFromServiceClass` may need the option to accept a class whose value the features do not carry.
2. **If it cannot express it, stop and say so, and keep `lotFill` with that reason written beside it.** Two mechanisms with a stated reason beat one that does not fit, and this is explicitly an acceptable outcome - the issue says so. Report it and I will take it to the maintainer; do not force the fit.
3. **Nothing a visitor sees may move.** That is the whole test of this change: both maps draw exactly as they do now, from the service instead of from a pasted colour. Before and after images of **both** maps, desktop and the phone viewport (`PHONE_VIEWPORT`, 375 x 812, from `test/smoke/aggiemap/fixtures.ts`), and say in the body that the colours match. If a colour does move, the pasted one was wrong or stale - that is a finding worth its own line in the body, not something to paper over.
4. **Extend, don't copy.** If `symbolFromServiceClass` needs a new option, add it to the existing one and say what you added; do not write a second helper. A behaviour copied between definition files is a one-off too - that is how game-day refresh came to be written three times (#2581).
5. **A test.** This is labelled a bug, so it gets one: whatever proves each layer's symbol now comes from the service rather than a literal. If the only honest check is the images, say why in the body.

### Branch and don't touch

`fix/2007-symbol-from-service-class` from the latest `development`. The event definitions are free now that #3960 and #3964 have merged. Don't touch `libs/ui-kits/ngx/search`, `test/smoke/aggiemap/keyboard.spec.ts` (PR 3971) or anything under `libs/gisday` (PRs 3954, 3955, 3963, 3965). Nothing mentioning EPSG:32139.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #2007` as the only closing keyword. Report `reports/<date>-a99.md`, with your answer to step 1, the four images, and whether any colour moved. Then say "branch ready: <name>", or "no branch" with the result if step 2 applies.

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
