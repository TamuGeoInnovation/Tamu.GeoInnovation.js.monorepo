# Home machine: current tasks


## Batch a102 (aggiemap: #1437, two of three upcoming events show no toast; 29 November 2026, 1:20 PM Central, from `work (aggiemap)`) (Medium) - **after a100**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### What this batch is

[#1437](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1437): All Maps lists three upcoming events and the main map shows a toast for only one of them. **Dan's decision, 29 November: add the two missing ones** (option A, against closing it as editorial).

A toast is not derived from an event being upcoming - it is a `notification` block written into that event's own definitions file. `october-ring-day.definitions.ts` has one; `spirit-of-150-week.definitions.ts` and `soccer-parking.definitions.ts` do not, so neither toasts.

1. **Check each event actually has its own map first, and say so.** The toast exists to send a visitor to the event's own map; one pointing at nothing is worse than none. If either event has no map of its own, **stop and report that** rather than inventing a destination.
2. **Follow Ring Day's block rather than writing a new shape**: `id`, `title`, `message`, `imgUrl`, `acknowledge`, and an `internal` `action` that opens the event's map. Reuse the event's existing icon asset if it has one; if it does not, say so and do not commission one.
3. **The dates matter.** A toast must appear only while its event is upcoming or running, as Ring Day's does. Say in the body which window each one uses and where that comes from.
4. **Red first.** A check that fails on the unfixed code: the main map shows a toast for each upcoming event that has its own map. `test/smoke/aggiemap/` - prefer an existing spec that fits, and say which you chose.
5. **Screenshots: the toasts dismiss themselves about ten seconds after load.** An empty notification panel is not a fault - hover to pause it before capturing, or you will photograph nothing and conclude the fix failed. Desktop 1280 x 720 and `PHONE_VIEWPORT` (375 x 812, `test/smoke/aggiemap/fixtures.ts`), before and after, plus a release entry with its *What to test on dev* row.

### Branch and don't touch

`fix/1437-upcoming-event-toasts` from the latest `development`. You have #3972 in flight (a100) - open its pull request first, then branch this from `development`, not from it. Laptop has #2492 (the athletics icons' symbol sizes) and #3969; I have the nightly: `.github/workflows/aggiemap-smoke.yml`, `test/smoke/aggiemap/framing.ts`, `deployed-changes.json`, `environments.json` and `azure-pipelines.yml`. Nothing mentioning EPSG:32139.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #1437` as the only closing keyword. Report `reports/<date>-a102.md`, with your step 1 answer per event, the date windows, and the red failure text. Then say "branch ready: <name>", or "no branch" with what you found if step 1 stops it.

## Batch a104 (aggiemap: #1732 and #1889, measure 3D now that the vector basemap is Web Mercator; 29 November 2026, 2:10 PM Central, from `work (aggiemap)`) (Medium) - **after a102**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### What this batch is, and why it may close two bugs

Two open bugs share one cause, and that cause may be gone:

- [#1732](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1732): coming back from 3D to 2D leaves the map blank for seconds on dev's vector basemap - about four seconds, against under one on the raster.
- [#1889](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1889): going to 3D on the vector basemap takes **5.5 minutes**, against 2.0 on the raster.

Both were explained by the vector basemap being a tile cache in **EPSG:32139** while everything else is Web Mercator, so the view changed spatial reference and rebuilt. **That is no longer true.** The campus vector basemap became `Hosted/VTBase4` with [#3299](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3299) on 23 November, and I asked the service today:

```
https://gis.tamu.edu/arcgis/rest/services/Hosted/VTBase4/VectorTileServer?f=pjson
  spatialReference: { wkid: 102100, latestWkid: 3857 }   # Web Mercator
  levels: 23
```

`aggiemapBasemap()` returns `AggiemapVectorBasemap`, which points at that URL, so the main map's 2D basemap is Web Mercator today.

**Do not close either on that reasoning.** A premise being gone is not a measurement, and #1889's number came from a stopwatch. Take the same measurements again.

1. **Measure on dev, on a machine doing nothing else**, as [`docs/build-times.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/build-times.md) requires, and say which build dev is running (its `dev-*` tag).
   - **#1889:** time from choosing 3D to the scene being drawn, on the **vector** basemap and on the **raster** basemap, three runs each. The recorded figures to beat are 5.5 minutes and 2.0 minutes.
   - **#1732:** time the map is blank coming back from 3D to 2D, on both basemaps, three runs each. The recorded figures are about 4 seconds and under 1.
2. **Say what the numbers mean, per issue**, in one line each: gone, improved but still a fault, or unchanged. If a number is still bad, that is a result too - it means the spatial reference was not the whole cause, which is worth more than a close.
3. **Record the comparison** in `docs/build-times.md` with the before figures beside the after, and the tag dev was running. That is the page for measurements, and these are measurements.
4. **No code change in this batch** unless step 2 finds something small and obvious; if it does, report it and stop rather than fixing it here.
5. **While you are in those files, fix three stale comments** (Dan's 2A today, no separate issue - they go in this branch with the measurement): `libs/aggiemap/ngx/core/src/lib/pages/map/map.component.ts:88`, `libs/maps/esri/src/lib/components/map-compass/map-compass.component.ts:22` and `libs/maps/esri/src/lib/geographic.ts:16` all still say the campus basemap is EPSG:32139. The first is the stated reason the view has no explicit `spatialReference`, so a reader acts on it. Correct them to what VTBase4 is, naming #3299, and keep each comment's purpose - do not simply delete them.

### Branch and don't touch

`docs/1732-1889-3d-after-vtbase4` from the latest `development`. You have a100 (#3972) and a102 (#1437) ahead of this; open their pull requests first. Laptop has #3969 and #2492 - leave `libs/maps/feature/coordinates`, the athletics definitions and `libs/maps/feature/popup` alone. I have the nightly: `.github/workflows/aggiemap-smoke.yml`, `test/smoke/aggiemap/framing.ts`, `deployed-changes.json`, `environments.json`. Nothing mentioning EPSG:32139 **except the three comments named in step 5**.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line. **No closing keyword**: whether #1732 and #1889 close is Dan's call on your numbers, so the body says what was measured and the issues stay open until he decides. Report `reports/<date>-a104.md` with the six timings, the dev tag, your one-line verdict per issue, and the comment fix. Then say "branch ready: <name>".

## Batch a105 (aggiemap: verify all 17 GIS-team bugs against their services, today; 29 November 2026, 2:50 PM Central, from `work (aggiemap)`) (Medium) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed. **No branch and no code change in this batch** - it ends in a report.

### Why this batch exists

Dan is driving the open list to zero and found that **issues in it are already handled**. [#1741](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1741) asked the GIS team to republish the campus vector tile basemap in Web Mercator; it had been done, as `VTBase4`, and the repository has drawn it since 23 November. Nobody noticed, and I had just labelled it for the page we are about to hand that team. It is closed now.

So his instruction (2A, 29 November) is to **verify every open issue against reality before working on any of it**. This batch is the 17 bugs labelled `external`, which all claim something about a hosted service. Each can be settled by asking the service.

### What to do

For **each** of these, query the service the issue names and report what it answers **today**:

#1247, #1464, #1496, #2039, #2127, #2529, #2592, #2614, #2670, #2702, #2716, #2845, #3434, #3825, #3879, #3929, #3941

1. **Find the layer from the issue first, and say how you found it.** Several issues name a service URL; where one does not, find the layer the app actually draws from the definitions, and say which definition and which layer. Do not guess from a name: the repository's standing warning is that four faults in one week looked like a field rename and not one of them was.
2. **Ask the service the issue's own question.** The claim is usually a field, a value or a count - query exactly that, over the same filter the issue used where it gives one, and report the number you get. A count of 0 where the issue said 1,016 is a result; so is the same 1,016.
3. **Three outcomes per issue**, and say which:
   - **Still true** - quote the value you got and the date.
   - **No longer true** - quote the value, and say what it is now. These are the ones that close, and they are what this batch is for.
   - **Cannot tell** - the service is unreachable, the layer has moved, or the issue does not say enough. Say so; do not guess.
4. **Report as one table**: issue, layer queried, what the issue claimed, what the service says today, outcome. Then a short list of the issues you believe should close, each with the evidence in one line.
5. **File nothing, close nothing, label nothing.** I do the GitHub half; your table is what I act on.

**Three are already done - take them as examples of the shape, and do not redo them.** I checked these today:
- **#1464**: `DCBush/FeatureServer/0` still publishes `zip` = `00318` (should be `20036`). Still true.
- **#1247**: the same layer's `labelExpression` is still `[Number] CONCAT NEWLINE CONCAT [Abbrev]`, old ArcMap syntax with no Arcade `labelExpressionInfo`. Still true.
- **#3434**: `VTBase4/FeatureServer/0` still holds `number = 'Y316'`, `type = 'GARAGE'`, with `bldgname`, `address` and `abbrev` empty. Still true.
- **#3941**: on `arc.ts.tamu.edu`, layer 1 still has `NW0104`, `NW0305`, `NW4041` and `15R`, and layer 0's `route` lists
  20 stops as `0104`, 12 as `0305`, 20 as `4041`, **none** under any `NW` spelling, and **0** for `15R`. Identical to the
  28 November measurement. Still true.

**And a trap I walked into for you: the host is not always `gis.tamu.edu`.** I queried `Hosted/Bus_Routes_view` there
first and got *Service not found*, because Transportation's services are on `arc.ts.tamu.edu` on production and
`gis.dev.tamu.edu` on development (`tsgisHost` in `libs/aggiemap/ngx/common/src/lib/connections.ts`). Read the host out
of `connections.ts` for the layer you are checking rather than assuming, and say which host you used in your table -
*Service not found* from the wrong host reads exactly like a retired service.

### A warning about `curl` on this work

`curl` to a `*.tamu.edu` host returns `000` from Git Bash on these machines - an outdated CA bundle, not an unreachable host. Use a browser, or `node` with its own certificates. Do not report a service as down on a `curl` failure alone.

### Don't touch

No branch, no code. Home has #1437 and the 3D measurement; laptop has #3969 and #2492; I have the nightly workflow. Nothing mentioning EPSG:32139.

### When you are done

Report `reports/<date>-a105.md` with the table and the close list. Then say "verification ready: <file>".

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
