# Home machine: current tasks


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

## Batch a106 (aggiemap: #3776, the four high CodeQL alerts to zero; 29 November 2026, 3:05 PM Central, from `work (aggiemap)`) (Medium) - **after a104**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a105 was the best work of the day

Fourteen layers asked of their own services, with the host and the query written down for each, and **five of the seventeen turned out to have changed**. #2127 is closed on your evidence - 80 paged requests, 0 refused, against the ~20 its rate predicted - and #2702, #2716 and #2529 are with Dan with your numbers on them. The three things you flagged as limits of the method are what make it trustworthy: that the TS host answers 499 or 404 even for a made-up service name, so "locked" is all it can prove; that #2039 has no service behind it at all; and that some of #3825's blanks are a single space rather than null.

a102 is open as [PR 3983](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3983), and your correction to my brief is in it: notices are a `toast` on the configuration now, not the `notification` block #1437's body describes. The issue was a year old and the code had moved.

### What this batch is

[#3776](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3776): CodeQL's open alerts are down to **four high, no critical**, from one critical and 25 high. These four, read from the API today:

| Alert | Rule | Where |
| --- | --- | --- |
| 29 | `js/incomplete-hostname-regexp` | `apps/ues-operations-angular/src/environments/definitions.ts:28` |
| 28 | `js/path-injection` | `serve-dist.js:35` |
| 27 | `js/path-injection` | `libs/common/node/fs/src/lib/common-node-fs.ts:76` |
| 19 | `js/path-injection` | `tools/load-timing/serve-and-measure.js:32` |

1. **Read each alert before changing anything**, and say in your report what the real risk is for each. `gh api repos/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/code-scanning/alerts/<n>` gives the rule, the path and the data flow. Three are the same rule in three different places and may want three different answers.
2. **An incomplete hostname regexp is usually a missing anchor or an unescaped dot**, and the fix is to make the pattern mean what it was meant to mean. Say what it matched before and what it matches after; a hostname check that gets *stricter* can break a real host, so name which hosts still match.
3. **Path injection in a build or tooling script is not the same as in a served application.** `serve-dist.js` and `tools/load-timing/serve-and-measure.js` serve files locally for a measurement; `libs/common/node/fs` is a library anything may call. Fix the library properly - resolve and verify the path stays inside its root. For the two scripts, say whether the fix is the same guard or an accepted risk; **an alert dismissed as "used only locally" is a decision, not a fix**, so if you believe one should be dismissed rather than fixed, say so and leave it to me. Do not dismiss it yourself.
4. **A test where one is possible.** A path guard is testable: a path that escapes its root must be refused. Where a rule's fix cannot be tested meaningfully, say why.
5. **Expect no visible result**, so the pull request carries the `no-visible-change` label and no release entry. Say that in the body.

### Branch and don't touch

`fix/3776-codeql-high-alerts` from the latest `development`. Laptop has #3969 and #2492; I have the nightly workflow (PRs 3982 and 3984 are open on it). Don't touch anything under `test/smoke/aggiemap`, `.github/workflows/` or the event definitions. Nothing mentioning EPSG:32139.

`scripts/pre-pr-check.sh` with `affected`, and `--label no-visible-change`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #3776` as the only closing keyword - **and do not let the words "fix", "close" or "resolve" fall within a few characters of any other issue number**, which is how a body closes something it should not. Report `reports/<date>-a106.md` with the risk you found per alert, what you changed, and any alert you think should be dismissed rather than fixed. Then say "branch ready: <name>".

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
