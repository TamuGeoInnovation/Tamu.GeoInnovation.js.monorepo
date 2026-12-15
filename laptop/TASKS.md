# Laptop: current tasks

## No batch queued (14 December 2026, 6:25 PM Central) - **stay idle**

b12 is done and its report is read. Nothing is queued: whether `51197b688` clears for production is with the
maintainer.

**b12's cause, corrected.** The failures are [#4003](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4003),
not #4178. Measured from the work computer at 6:10 PM Central, twenty `returnCountOnly` requests per layer straight
at the service: `FCOR/MapInfo_20190529` refused 6 of 20 on layer 0, **7 of 20** on layer 1 (Single Occupancy
Restroom Locations), 6 of 20 on layer 2 and 2 of 20 on layer 4 (Emergency Phones), every one
`Unable to complete operation.`; `Hosted/VTBase4` buildings answered 20 of 20. #4178 is a 503
`User couldn't access this resource` on every service, which is a different fault. The numbers are on #4003.

**The fourteen "never finished drawing" failures are that same refusal.** `/events/womens-basketball` on dev at
6:15 PM Central draws its basemap, buildings, lots, legend and labels, with all twenty layers loaded and no error;
only the restroom layer's count failed, and the probe's `ready` stayed false behind a visibly finished map. A layer
that will not answer a count holds the map's ready signal open, so one external refusal is reported twice and the
run takes 2.1 hours instead of thirty minutes.

**Keep** `C:/TAMU/wt-b11` at `51197b688` and `C:/TAMU/laptop-tools/b11/release.log`. A repeat run, if the
maintainer asks for one, starts from that worktree.


## Batch b12 (aggiemap: the release tier on the same build - the answer to b11's question 1; 14 December 2026, from `work (aggiemap)`) (High) - **next**

**Yes: run the release tier now, on the build you already have** (`51197b688`, `C:/TAMU/wt-b11`).

```
test/smoke/aggiemap/run-local.sh development release
```

About thirty minutes, every spec once.

**Your reading of b11's three failures is right, and I am not holding the run for them.** Single Occupancy Restroom
Locations and Emergency Phones are both `inforUrl`, which a dev build reads from **production's** GIS server
(`READ_FROM_PRODUCTION_ON_DEVELOPMENT`, #2744), and production's ArcGIS has answered 503 on every service since
9 December ([#4178](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4178), Urgent, open).
"Unable to complete operation." and "Pagination is not supported." from that server are that outage. The release
tier loads every map once, so expect the same two layers to fail on more maps than quick reached: report them as
production-sourced and do not chase them.

**Do not probe production.** #4178 is mine.

**Your other two questions are answered so you are not waiting on them:**

- **The empty dev bus-stop layer is mine.** I am reading production's count and it goes in
  `docs/gis-service-differences.md` with its kind. Nothing for you to do.
- **The trip map never drawing gets its own issue**, filed from your three attempts. If the release run reproduces
  it, say so in the report; do not investigate it in this batch.

**On #4187:** the lot and the point of interest both passing on dev is the confirmation that fix needed. The bus
stop being untestable on dev for want of features is a clean finding, not a gap.

### After it

Report to `laptop/reports/2026-12-14-2.md` and stop. **The `dev-*` tag is mine, not yours**, and nothing in this
batch goes near production, a pull request or a merge.

**Your heartbeat task did not restart after the reboot** - the roster reads it 64 hours stale while you are plainly
working. Restart it when you have a moment; it changes nothing about this batch.

## Batch b11 (aggiemap: the 14 December dev build - [#4187](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4187)'s three popups on dev, then the quick and release tiers; 14 December 2026, from `work (aggiemap)`) (High) - **next**

**b10 is done** - its resolver merged as PR 4153, not on this machine. Everything below b11 in this file is
older than that and none of it is next; b11 is the only live batch.

**The rules:** announce every step before and after; reread `TASKS.md` before each step; one check or run at a
time on your machine. **Read code from `origin/development`, never a checkout.** No sign-in needed for any of
this. **Do not tag anything** and do not open or merge a pull request - the report comes back here.

### What is being tested

A dev release went out on 14 December 2026 carrying [#4187](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4187), the Aggieland
Saturday popups: the map's definition named its fields `Event`, `Type`, `Notes`, `StopType`, `StopName` and
`Route` with capital letters, and the service publishes them in lower case. Attribute names resolve
**case-sensitively** and a name that resolves to nothing is silent, so a lot's popup was titled with the raw
template text `{attributes.Event} Parking` and showed only its lot name. Merged as PR 4189 at `51197b688`.

**Step 1. Confirm which build dev is running, before anything else.** Open
<https://dev.aggiemap.tamu.edu> and read the commit from the console banner. It must be `51197b688` or a later
commit. **If it is older, stop and report that** - the release had not landed when you started, and nothing
below means anything against the previous build. Say in the report which commit you read and when (US Central).

**Step 2. The three popups, by clicking, with a screenshot of each.** At
<https://dev.aggiemap.tamu.edu/events/aggieland-saturday/map/d>:

| Click | What must be true |
| --- | --- |
| Any parking lot | Title reads **Aggieland Saturday Parking** - no `{attributes...}` anywhere - and the panel shows **Type**, **Lot Name** and **Notes**, three lines where it used to show one |
| Any bus stop | Title names the stop's side, e.g. **Aggieland Saturday Bus Stop (West)**, and the panel shows **Stop Name** and **Route Number** |
| Any point of interest | The panel shows **Type** |

**The third one is the one that matters most**, and it is why this batch exists. It is the only acceptance
criterion of #4187 that was never verified by clicking: on the local dev server its markers would not take a
click where `view.toScreen` reported them, which looks like multipoint rendering and is not the bug. Its field
is published and populated (`type`, 415 of 415 features, on dev as well as production - both checked on
14 December), so the expectation is that it simply works. **If it does not open at all, that is a separate
finding, not a failure of #4187** - say which of the two you are reporting.

Put the three images in `laptop/reports/b11/`. A lot popup with no Notes line, or any `{attributes` on screen,
is a failure: report it and stop clicking.

**Step 3. The quick tier on dev.** From a worktree at `51197b688` (or whatever Step 1 found, if later):

```bash
test/smoke/aggiemap/run-local.sh development quick
```

It prints the set it will run, and the files it could not map to a test, before the first test starts -
**put that set in the report**, because the tier's whole point is that it only covers what changed. One of the
specs it should pick up is `popup-template-fields.spec.ts`, new in PR 4189: it asks each service whether every
`{attributes.X}` a popup template names is a field that layer publishes. It passes against production and
against dev - the Aggieland Saturday service publishes the same lower-case names on both - so a failure there
is real, not an environment gap.

**Step 4. Then the release tier on dev, on the same build.** Only once Step 3 has passed:

```bash
test/smoke/aggiemap/run-local.sh development release
```

About thirty minutes, every spec once. **Running both tiers is deliberate, decided by the maintainer on
14 December 2026 - do not skip one as redundant.** Quick answers in six to ten minutes whether the build is
sane; release is what clears the one build that is going to production, and this build is going. The rule it
could be confused with, [#4100](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4100), says only that quick is not run *after* a
release run has already passed - the other direction is fine, and is what is being asked for here.

**If Step 3 fails, stop and report. Do not start Step 4** - thirty minutes against a build that has already
failed its six-minute tier buys nothing, and the director needs the failure sooner than that.

Report per environment what failed and why, not pass or fail alone - for both tiers, separately. A manual run
opens no health issue, so if something fails, say so in the report rather than assuming a run has recorded it
anywhere.

**Production is not in this batch.** Its ArcGIS server returned 503 on every service on 9 December
([#4178](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4178), Urgent, still open), which voided that day's production release run.
Do not run any tier against production, and do not treat #4178 as something to check: the director is handling it.

### Don't touch

Any branch with an open pull request. `development` itself. Nothing in this batch needs a branch at all: it is
a deployed environment and a read-only suite.

### What follows

Write `laptop/reports/2026-12-14-1.md` and say "work report ready: laptop/reports/2026-12-14-1.md". The dev tag
and anything to do with production are the director's, not yours.

## Batch b10 (aggiemap: [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143), the GIS2 field names; 8 December 2026, from `work (aggiemap)`) (Urgent) - **next**

**Queued to the lab as L2 and moved here on the maintainer’s decision**, because no session was running on that machine and you had just measured every affected service for b9. Your b9 table on [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143) is the evidence this batch is checked against - you already know more about this than the batch below says.

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. One check at a time on your machine, 16 GiB. No sign-in needed. **Read code from `origin/development`, never a checkout.**

### What happened

The enterprise geodatabase behind the **development** ArcGIS server was replaced on 7 December 2026 with the upgraded GIS2 database. GIS2 names joined fields **without the `GIS.` database prefix**: `GIS.TS.Lot_Use.Vendor_Lot` is now `TS.Lot_Use.Vendor_Lot`. Production keeps the old names until it is switched, on a date nobody has given us. AggieMap has the old names written into about 25 source files, so on development those queries select nothing and the maps draw their legend and no lots.

Filed by the GIS team themselves, which is why the list of names in the issue is worth trusting as a list - but they read it out of the **minified dev bundle**, so check every grouping against the source.

### What this chat verified against the live services, 8 December 2026

Do not re-measure these; build on them.

| Checked | Result |
| --- | --- |
| dev `TS/VendorParking/MapServer/0` field list | 49 fields, all `TS.*` (`TS.ParkingLots`, `TS.Lot_Use`, `TS.Lot_Notes`) |
| dev, `"TS.Lot_Use.Vendor_Lot" = 1` | **62 lots** |
| dev, `"GIS.TS.Lot_Use.Vendor_Lot" = 1` | **HTTP 400**, "Failed to execute query" |
| prod `TS_Events/VendorParking/MapServer/0` | 49 fields, all `GIS.TS.*` |
| prod `TS_Events/TS_Main/MapServer/6` | 58 fields, all `GIS.TS.*` |
| dev `TS/TS_Main/MapServer` layer list | 0,1,2,3,4,5,7 - **no layer 6, Parking Lots** |
| `LotType` on either VendorParking | **not published on either host** |

The last two are the GIS team’s, not ours, and are being reported separately. **Do not try to work around either in this branch.** The missing `LotType` is the recorded difference in [#1981](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1981), which is why the vendor map stays wrong on development however the prefixes are fixed.

### The decision, so it is not re-litigated

The maintainer chose **one shared resolver, per layer** (8 December 2026). The GIS team suggested either that or two name sets chosen by environment. **The environment switch is wrong by construction**, and this is the reason:

`READ_FROM_PRODUCTION_ON_DEVELOPMENT` in [`connections.ts`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/libs/aggiemap/ngx/common/src/lib/connections.ts) makes a **development build** read `tsParkingLotsUrl`, `businessParkingUrl`, `contractorParkingUrl` and `freshmanParkingUrl` **from production**. So a single development build talks to GIS2 services and old-name services at the same time. A per-environment constant cannot be right for both, and two name tables is exactly the "two pieces of code that would both need changing to fix one bug" that `CLAUDE.md` names as the tell.

### What to build

**Look first, and say in the report where you looked.** `libs/common/utils/**` for the helper, `libs/maps/**` for where layer sources become Esri layers, and `libs/aggiemap/ngx/common/src/lib/search-sources/search-sources.ts` and `libs/maps/feature/trip-planner/**` for the two query builders. **One utility, exported from its library’s index** - not a copy per call site.

1. **The resolver.** Given a layer’s reported `fields` and a configured name, return the name the service actually publishes: match on the **last two segments** (`Lot_Use.Vendor_Lot`), then on the last one, and return the configured name **unchanged** when nothing matches. Unchanged, not empty - a wrong guess is worse than the status quo.
2. **Apply it where a configured name is carried:** `definitionExpression` strings, `outFields` strings, `popupData` fields, the search sources’ `keys`, and the trip-planner’s `where` clauses. For the SQL strings **rewrite each quoted token; do not parse SQL.**
3. **Resolve per layer, at load**, from the layer’s own `fields` once it has loaded. For a MapImageLayer sublayer `fields` may be empty - then read `<layer url>/<id>?f=json`. Say in the report which path each layer kind took.
4. **Leave the names in the definitions as they are.** The point of the resolver is that the same configuration works on both databases.

### The tests, and prove one red first

- The resolver, against **both real field lists** captured as fixtures from the live services: a `GIS.`-prefixed configured name resolves to `TS.*` against the GIS2 list, stays itself against the production list, and stays itself when there is no match at all.
- A definition’s `definitionExpression` rewritten against the GIS2 list.
- **Prove it red:** against unmodified code, the GIS2 case must fail, and the report says with what message.

### What this cannot prove on your machine, and what to do about it

**A local build reads production’s services**, so the fix is a no-op locally and a local screenshot shows nothing. Host selection is `location.hostname.includes('dev')' in `readsDevelopmentGisServer`, with no override, so there is no way to point a local dev server at the development GIS server.

So: **capture the "before" from the deployed development site now**, while it is still true - Vendor Parking at `/parking/vendor-parking` drawing its legend and no lots - and write it to `docs/screenshots/<slug>/`. The "after" can only come from a development deploy of this branch, which the maintainer starts. **Do not reach for the `no-visible-change` label**: the change is visible, and the label would be a false record. Put the pages in the release-notes entry’s *What to test on dev* row and say in your report that the "after" image is outstanding - that is a question for this chat, not something to decide.

**Added 8 December 2026, after reading the gate itself: the image check almost certainly will not fire on this change, so do not plan around it.** `.github/scripts/require-screenshots.mjs` flags only `.html`, `.scss`, `*.component.ts` and `*.directive.ts`. A resolver in a utility library, the definitions and the query builders are none of those, so the check reports "no user-visible files changed" and passes - which is what it has just reported for [#4103](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4103). So:

- **Still add the release-notes entry.** The gate not firing is not the same as the change being invisible to a reader; a dozen maps going from empty to drawing is the most visible thing in the release.
- **Still capture the "before" from the deployed development site**, and link it from the entry.
- **Do not reach for the `no-visible-change` label.** Nothing needs silencing.
- If a `.component.ts` or a template does end up in the change, the gate fires and the "after" image problem is back - say so rather than labelling your way past it.

### What not to do

- Do not change anything about production’s names, or add an environment switch.
- Do not edit the allowed-failure lists in `test/smoke/aggiemap/environments.json` in this branch.
- Do not fix the missing `TS_Main` layer 6 or the missing `LotType`. Both are the GIS team’s.
- Do not touch [#4105](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4105) (RNS Spaces labels) or [#4103](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4103) (break/summer dates). Both are being done in the director chat; [#4105](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4105) edits `main-parking.definitions.ts` and [#4103](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4103) edits `break-summer.definitions.ts`. **Stay out of those two files.**

### What to send back

One branch, `scripts/pre-pr-check.sh` **Exit 0** read from the log’s own `Exit N` line, and "branch ready: <name>". Questions go in the report under **Questions for the director chat**, with options and a recommendation - this chat asks the maintainer, you do not.

## Batch b9 (aggiemap: the per-map evidence for [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143), and correcting the [#4138](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4138) register row; 8 December 2026, from `work (aggiemap)`) (Urgent) - **done; PR 4146 is open for the register, the table is on #4143**

**The rules:** announce every step before and after; reread `TASKS.md` before each step. Read code from `origin/development`, never a checkout. One check at a time, 16 GiB. No sign-in needed.

### Stop polling - the answer arrived

**b7 step 2 is cancelled.** It was waiting for the development TS parking services to list their layers again with believable counts. They are back, and they are not coming back in the shape it was waiting for: the GIS team replaced the geodatabase behind the development server on 7 December 2026 with the upgraded **GIS2** database, which names joined fields **without the `GIS.` database prefix**. They filed it themselves as [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143). So [#4138](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4138) was right about the symptom and wrong about the cause, and the thing it was waiting on will never happen.

This chat verified the following against the live services on 8 December 2026 - build on them, do not re-measure:

| Checked | Result |
| --- | --- |
| dev `TS/VendorParking/MapServer/0` | 49 fields, all `TS.*` |
| dev, `"TS.Lot_Use.Vendor_Lot" = 1` | **62 lots** |
| dev, `"GIS.TS.Lot_Use.Vendor_Lot" = 1` | **HTTP 400** |
| prod `TS_Events/VendorParking/MapServer/0` | 49 fields, all `GIS.TS.*` |
| prod `TS_Events/TS_Main/MapServer/6` | 58 fields, all `GIS.TS.*` |
| dev `TS/TS_Main/MapServer` | layers 0,1,2,3,4,5,7 - **no layer 6** |
| `LotType` on VendorParking, either host | **not published on either** |

### 1. The per-map evidence table

The GIS team’s own list in [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143) was read out of the **minified** development bundle, so its grouping by map is a guess. Replace it with measurement. For **every** map in that issue’s two tables:

1. Take the service from [`connections.ts`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/libs/aggiemap/ngx/common/src/lib/connections.ts) - the config key is named in the issue - resolved for a **development** host.
2. Read the layer’s field list from `<layer url>?f=json`.
3. For each field name our code uses on that map, say which of three it is: **(a)** present under the unprefixed `TS.*` name, **(b)** present under neither form, or **(c)** present unchanged.
4. Where it is (a), run the real query our code runs with the unprefixed name and **report the row count**.

**Case (b) is the valuable one**: a name that exists under neither form is not a prefix problem, it is a field the service does not publish - a data fault for the GIS team, and renaming it in our code would look like a fix and change nothing a visitor sees. `CLAUDE.md` has four of those in one week. `LotType` is already known to be one ([#1981](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1981)); find the rest.

**Take every row and report each population separately - do not sample.** A `returnCountOnly=true` query per name is the whole job; it is cheap.

**Four services are the trap.** On a development build `tsParkingLotsUrl`, `businessParkingUrl`, `contractorParkingUrl` and `freshmanParkingUrl` are read **from production**, by `READ_FROM_PRODUCTION_ON_DEVELOPMENT`. Those four keep the **old** `GIS.` names on a development build. Check them against production, mark them in the table, and say so plainly - this is the fact that decided the fix, and a table that gets it wrong will send somebody down the environment-switch path.

**The table goes on [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143) as a comment**, not in a branch. It is what the lab’s fix is checked against and what goes back to the GIS team.

### 2. Correct the register row

[`docs/gis-service-differences.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/gis-service-differences.md) is the page handed to the GIS team, and its row for the 14 TS parking services currently files them under **Broken or empty data** as the GIS team’s fault. That is now wrong twice over: the services are not broken, and the stale names are **ours**. A wrong row on that page is worse than no row, because it gets handed over.

Correct it so the page says what is actually true, and split what is genuinely theirs from what is ours:

- **Ours:** the `GIS.`-prefixed names in the code, tracked by [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143). Not a service difference at all once the resolver lands - say which kind it is, and if none of the existing kinds fits, add one, as [#4110](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4110) did.
- **Theirs:** `TS_Main/MapServer` on development has **no layer 6, Parking Lots**. File that as its own issue (Bug, `bug`, Priority **High**, project Texas A&M Aggiemap, Status Todo, assignee `danielgoldbergtamu`) and give it a row. Set the Priority yourself and say why; do not ask.
- **Theirs, already recorded:** `LotType` published on neither host ([#1981](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1981)). Leave that row as it is; just check it still reads true.

Keep the counts at the top of the page and the matching sentence in `CLAUDE.md` in step with whatever you change. `scripts/check-gis-differences.mjs` fails if a service in `READ_FROM_PRODUCTION_ON_DEVELOPMENT` is missing from the page.

### Stay out of these files

Three chats are in this repository at once today:

| File | Who | For |
| --- | --- | --- |
| the resolver, and every parking definition | the lab, batch L2 | [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143) |
| `break-summer.definitions.ts` | the director chat | [#4103](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4103) |
| `main-parking.definitions.ts` | the director chat | [#4105](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4105) |
| `docs/gis-service-differences.md` | **you** | this batch |

### What to send back

The measurement table as a comment on [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143). One branch for the register correction - docs only, so the `no-visible-change` label - with `scripts/pre-pr-check.sh` **Exit 0**, read from the log’s own `Exit N` line. Then "branch ready: <name>". Questions go in the report under **Questions for the director chat**, with options and a recommendation.

## Batch b6 (aggiemap: Monday’s three Dependabot pull requests; 7 December 2026, from `work (aggiemap)`) (Low) - **after b9**

**Why this comes first in the file.** b4 remains the higher priority and remains blocked on a dev build only the maintainer starts - nothing since Friday afternoon. **If the build lands mid-check, finish the check you are in, then do b4**, then come back to the rest of this. Do not abandon a running check.

**The rules:** announce every step before and after; reread `TASKS.md` before each step. Read code from `origin/development`, never a checkout. **One check at a time, 16 GiB** - these are three separate checks run one after another, never together. No sign-in needed.

### The three, in this order

| PR | Issue | What moves | Why this order |
| --- | --- | --- | --- |
| [4123](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4123) | [#4126](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4126) | `eslint` 10.15.0→10.16.0, `eslint-config-prettier` 10.1.8→10.1.9 | Smallest, and a new ESLint minor failing lint is the quickest thing to find out |
| [4122](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4122) | [#4125](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4125) | the eight `nx` packages, 24.0.7→24.1.0 | Moves the build tool itself, so run it while you are watching |
| [4124](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4124) | [#4127](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4127) | ten patches and minors, including `maplibre-gl` and `swiper` | Needs a look at a map as well as a check |

**Every one is a patch or a minor. There is no major in this batch**, so none of them is the maintainer’s separate decision, and the seven-day cooldown is already applied by `.github/dependabot.yml`. Each issue holds the full reasoning - read it rather than inferring the risk from the version numbers.

### For each one

```bash
gh pr checkout <n> -R TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo
scripts/check-in-volume.sh <branch>
```

`affected`, not a project list: these are dependency changes, not bug fixes. The script runs `npm ci` from the committed `package.json` and `package-lock.json` alone whenever either changes, which is the thing that catches a lock CI would refuse. **Read the log’s own `Exit N` line**, not the wrapper’s.

Then the **lock diff**:

```bash
git diff origin/development...HEAD -- package-lock.json
```

**Only the named packages and their own dependencies may move.** Anything else that shifted is the finding - [#2112](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2112) is the case where a regenerated lock silently undid five packages’ updates and every check still passed, because nothing was broken, only not updated. For 4122, also confirm **all eight came out at 24.1.0**: a split where the runner is one version and a plugin another produces executor errors that read as a misconfigured target.

### The one extra thing, for 4124 only

`maplibre-gl` draws maps and `swiper` is the GIS Day carousel. **A minor in either can move what is on screen without failing a single test** - that is the class of change `tools/visual-baselines` exists for. So after 4124’s check passes, **look at a map**: the dev server on this branch, or the deployed dev site compared against it, whichever is cheaper for you. Say plainly in the report whether you looked and what you saw, or that you could not. "The check passed" does not answer this question and must not be reported as though it did.

### What to report

**A comment on each pull request** with its own result: the check’s exit line, the project counts per target, the lock diff’s verdict in one line, and the elapsed time. For 4124, the map as well.

**If one fails, do not stop the batch** - report it and carry on to the next. Three independent changes; one bad lock does not say anything about the other two. And if ESLint 10.16.0 fails lint on code nobody touched, **that is a finding, not a rule to disable**: send back the file and the rule name.

Then one report in `laptop/reports/` covering all three, and "work report ready: <file>".

**Do not merge anything and do not push to any of these branches.** They are Dependabot’s, on `TamuGeoInnovation`, and it rewrites them on every rebase. The merges are the maintainer’s.

## Batch b5 (aggiemap: Dependabot PR 4120, cross-spawn 7.1.2; 5 December 2026, from `work (aggiemap)`) (Medium) - **done, result on the pull request**

**Why this comes first in the file.** b4 is still the higher priority, but it is blocked on a dev build that only the maintainer starts, and that has not happened in 24 hours. This is work you can do now. **If the dev build lands while this check is running, finish this check, then do b4** - one check at a time on your machine, and a build does not go stale in half an hour.

**The rules:** announce every step before and after; reread `TASKS.md` before each step. Read code from `origin/development`, never a checkout. One check at a time, 16 GiB. No sign-in needed.

### What this is

[PR 4120](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4120) takes **cross-spawn 7.0.6 to 7.1.2**, tracked by [#4121](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4121), which has the full reasoning. **It is a security fix**, so it does not wait out the seven-day cooldown: three advisories lie in the range, two of them High, all three Windows-only command or argument injection. 7.1.2 itself carries no advisory - it repairs a regression the security releases introduced.

**Do not push to the branch.** It is Dependabot’s, on `TamuGeoInnovation`, and it is rewritten on every rebase.

### 1. The full check with a clean `npm ci`

From a worktree at the pull request’s head:

```bash
gh pr checkout 4120 -R TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo
scripts/check-in-volume.sh <branch>
```

`affected`, not a project list: this is a dependency change, not a bug fix. The script runs `npm ci` from the committed `package.json` and `package-lock.json` alone whenever either changes, which is the thing that catches a lock CI would refuse. **Read the log’s own `Exit N` line**, not the wrapper’s.

### 2. The lock diff

```bash
git diff origin/development...HEAD -- package-lock.json
```

**Only `cross-spawn` and its own dependencies may move.** Anything else that shifted is the finding, not a detail - [#2112](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2112) is the case where a regenerated lock silently undid five packages’ updates and every check still passed, because nothing was broken, only not updated.

### 3. Lint, run for real

**`eslint` is the only thing in the whole tree that requires cross-spawn**, at `^7.0.6`, which 7.1.2 satisfies. So a lint run is the direct exercise of the changed code rather than an indirect one, and it is the part worth saying explicitly in the report: lint ran, on this many projects, and passed. The package is dev-only and in no application bundle, so there is nothing a visitor could be exposed to and nothing to check in a browser.

### 4. What to report

Post the result **on [PR 4120](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4120)** as a comment, as any dependency check’s result goes on its pull request: the check’s exit line, the project counts per target, the lock diff’s verdict in one line, and the elapsed time. Then say "work report ready: <file>" with the usual report in `laptop/reports/`.

**Do not merge it and do not mark anything ready.** The merge is the maintainer’s.

## Batch b8 (aggiemap: prove `af397cf6d` against **production’s** parking services, without waiting for the GIS team; 7 December 2026, from `work (aggiemap)`) (Urgent) - **next, ahead of b7 step 2**

**The rules:** announce every step before and after; reread `TASKS.md` before each step. One thing at a time on your machine - the dev server and a check share 23.5 GB. Tag nothing.

### Why this exists

The GIS team have answered: **a database restore on the development server, testing an SDE upgrade, broke those services** (#4138). No ETA. So b7 step 2 waits on somebody else’s restore.

**It does not have to.** [`connections.ts:102`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/libs/aggiemap/ngx/common/src/lib/connections.ts#L102) picks the TS host from the page’s own address: a host containing `dev` goes to `gis.dev.tamu.edu`, anything else to Transportation’s production host, in the `TS_Events` folder. The suite’s `local-production` environment serves at `127.0.0.1:4200`, which is not a dev host - **so it points this build at production’s services, which are healthy.**

**What this proves, and what it does not.** It proves this build’s code against a working parking service, which is the one thing the 2:02 PM run could not. It does **not** prove the deployed bundle - but that is already established: dev serves `gitCommit af397cf6d1f796e8a08c7903ca83e62a0d8a6d3c`. The maintainer chose this over waiting (his 3a, 7 December).

### 1. The dev server, on this build

**Four of today’s seven merges changed `package-lock.json`**, so the `tamu-js-dev-nm` volume is behind it. Install first, from the `wt-b4` worktree at `af397cf6d` - **the same worktree the failing run used**, so nothing about the code differs:

```bash
MSYS_NO_PATHCONV=1 docker run --rm -m 16g -v "C:/TAMU/wt-b4:/w" -v tamu-js-dev-nm:/w/node_modules -w /w node:24.22.3 npm ci --no-audit --no-fund
```

**Then clear the Vite optimizer cache before starting**, unless your last dev server shut itself down cleanly - which in practice it did not. A leftover `.vite-temp` hangs the next start at `[optimizer] bundling dependencies...` with no error anywhere, and one volume serves every checkout (#2650):

```bash
MSYS_NO_PATHCONV=1 docker run --rm -v tamu-js-dev-nm:/nm node:24.22.3 sh -c "rm -rf /nm/.vite /nm/.vite-temp"
```

Then the server, exactly as `CLAUDE.md` gives it - `UV_THREADPOOL_SIZE` and `NX_WORKSPACE_DATA_DIRECTORY` are **not optional**:

```bash
MSYS_NO_PATHCONV=1 docker run -d --name aggiemap-dev -m 8g -p 4200:4200 -v "C:/TAMU/wt-b4:/w" -v tamu-js-dev-nm:/w/node_modules -w /w -e NX_DAEMON=false -e UV_THREADPOOL_SIZE=64 -e NX_WORKSPACE_DATA_DIRECTORY=/tmp/nx-workspace-data node:24.22.3 sh -c "node node_modules/nx/dist/bin/nx.js serve aggiemap-angular --host 0.0.0.0 --port 4200 --poll=2000"
```

**Before running anything, confirm it is reaching production’s services**, not dev’s. Load a parking map at `127.0.0.1:4200` and look at the requests: they must go to Transportation’s host and the `TS_Events` folder. **If any request goes to `gis.dev.tamu.edu`, stop** - the run would be worthless and would look like a pass or a fail for the wrong reason. Say what you saw.

### 2. The specs the 21 failures sat in

```bash
test/smoke/aggiemap/run-local.sh local-production one service-metadata
```

Then, one at a time, the rest of them: the night parking search, the motorcycle and service-loading parking-spaces checks, the break-summer popup, and `layer-in-view` on move-out, construction-map and hs-graduation.

**Nothing else.** This is not a second release tier: 1,229 tests already passed at 2:02 PM against dev and do not need running again.

### 3. What to report

The before and after, plainly, and the three things that make it a fact rather than a reading:

1. **Same build** - `af397cf6d`, the same worktree as the failing run.
2. **Different service** - production’s, confirmed from the requests, not assumed from the address.
3. **The counts**, per spec: failed all three tries at 3:45 PM against dev, and what they do now.

**If anything fails here, that is a different matter entirely** - it would be a real fault in this build against a healthy service, and it stops the release. Report it at once, with the message and whether it failed all three tries, and start no fix.

**Then stop the dev server properly.** `docker stop` kills it - Nx’s serve does not exit inside the ten-second grace - so whatever you do, clear `.vite` and `.vite-temp` afterwards with the command above, or you leave the next start in any checkout hanging.

**b7 step 2 still stands** for whenever the GIS team finish their restore: it is the cheaper proof and worth having as well, but it is no longer what the release waits on.

## Batch b7 (aggiemap: are the TS parking services broken on production too, and then the tag proof; 7 December 2026, from `work (aggiemap)`) (Urgent) - **step 1 done; step 2 CANCELLED 8 December 2026: the services are back with renamed fields, not restored - see b9 and #4143**

**The rules:** announce every step before and after; reread `TASKS.md` before each step. Read code from `origin/development`, never a checkout. Keep the `wt-b4` worktree at `af397cf6d`; step 2 runs from it.

**The maintainer decided both of these on 7 December, about 4 PM Central** (1a and 2a): find out whether production is affected before anything else, and **hold the dev tag** until the services answer and the failing specs are re-run. He tags nothing until then.

### 1. First, and urgently: is production affected?

Your b4 report found 14 TS parking services answering `countQuery returned error 400`, two listing no layers at all, and one layer `404 Layer not found`. **If those are the services production uses, parking is broken for visitors right now**, and it has nothing to do with today’s release. Nobody has established which it is. This chat could not check by hand - `arc.ts.tamu.edu` answers an anonymous request `Token Required`.

```bash
test/smoke/aggiemap/run-local.sh production one service-metadata
```

**Report this the moment you have it**, ahead of everything else below, and say plainly which of the two it is:

- **Production answers normally** - a development-server fault, the release decision is unaffected, and it is a request to the GIS team rather than an incident.
- **Production fails the same way** - that is a live fault visitors are seeing, and it outranks the release. Say so in one line and stop; the maintainer decides what happens next.

Whichever it is, **a difference between the two servers goes in the register** ([`docs/gis-service-differences.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/gis-service-differences.md)) **with its kind**, and this one is the GIS team’s rather than ours. File the issue with what you measured - the service names, the exact error, the counts, and the time in Central. Do not rename a field or edit a definition to work around it: of the four faults in one week that looked like a field rename, not one was.

### 2. Then the cheap proof for the tag, once the services answer again

Poll until the TS services list their layers again, then, **from the kept worktree at `af397cf6d`**:

```bash
test/smoke/aggiemap/run-local.sh development one service-metadata
```

If that passes, run the other specs the 21 failures sat in - night parking search, the parking-spaces checks, the break-summer popup, and `layer-in-view` on move-out, construction-map and hs-graduation - the same way, one at a time. **Together those are the proof that the 21 were the GIS server and not the build.** The maintainer did not ask for a second full release tier: it would re-run 1,229 tests that already passed, for another 1.7 hours.

**Report the before and after plainly**: failed all three tries at 3:45 PM, passes now, same build, same worktree, only the service changed. That sentence is what the dev tag rests on.

### 3. What is not in this batch

- **#4102** (micromobility, 4 of the 27) is the known flaky and needs nothing here.
- **`@heavy` building-clicks** on avp-parking and nsc-parking (2 of the 27) failed in this morning’s nightly on the **old** build, so they predate today. Worth its own issue if one is not already open - say which, do not start on it.
- **Do not tag anything, and do not touch production.** The `dev-*` tag, the promotion and the `prod-*` tag are the maintainer’s.

## Batch b4 (aggiemap: the release tier on the 4 December dev build, once it lands; 4 December 2026, from `work (aggiemap)`) (High) - **after b3**

**The rules:** announce every step before and after; reread `TASKS.md` before each step. Read code from `origin/development`, never a checkout, and run the suite from a worktree at the commit the build came from. No sign-in needed.

### 1. Wait for the build

The maintainer starts it; this chat does not. **Dev currently serves the 1 December build.** Poll:

```bash
curl -s -I https://dev.aggiemap.tamu.edu/index.html | grep -i last-modified
```

**Every two minutes, and start only when it is later than the 1 December build.** Say in `STATUS.md` that you are waiting and what for. **A run against the old build is worse than no run**, because it reads as a result. If nothing has changed after an hour, say so and keep waiting rather than running.

**7 December, 1:35 PM Central: the build is on its way.** The seven pull requests are merged and `development` is now **`af397cf6d`** (4115, 4116, 4119, 4120, 4123, 4122, 4124). The maintainer has started the build, so the next poll that moves is the one to act on; take your worktree at `af397cf6d` unless something else has merged by then, in which case take whatever the build was cut from and say which.

**Four of those seven changed `package-lock.json`.** Your Playwright run does not install from it, so this does not affect the smoke suite - but if you start the AggieMap dev server here afterwards, its `tamu-js-dev-nm` volume is now behind the lock and needs `npm ci` again before it is trusted.

### 2. Then the release tier, on dev

```bash
test/smoke/aggiemap/run-local.sh development release
```

**Release rather than quick, deliberately.** Quick is the tier that clears a dev build for its `dev-*` tag, and it would be the cheaper choice if dev were the destination. It is not: the maintainer wants today’s work **on production**, and the 150th Anniversary retirements ([#4108](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4108)) only become visible to anybody when a production release carries them - the code has been on `development` since 30 November. **A passing release run clears the dev tag as well** ([#4100](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4100), merged as PR 4101), so this is one run rather than two.

### 3. What is new in this build, and so worth watching

| Change | What to watch |
| --- | --- |
| The phone back link ([#4113](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4113) and [#4111](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4111)) | `mobile.spec.ts`’s six-route back-link block should now be **green on dev**. It was 6 failed, 26 passed before the deploy |
| Your calendar feed ([#4107](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4107)) | If its pull request made this build, `/events.ics` should be served as `text/calendar`. If it did not, say so rather than reporting its absence as a fault |

### 4. What to report

**Per environment, what failed and why, not pass or fail.** For each failure: the message, whether it failed all three tries, and - before any diagnosis - **whether the thing it asserts is something a merged change moved**. On 1 December that was the answer fourteen times out of fourteen, so it is worth checking first rather than last.

**#4102 is the one known flaky**, `layer-in-view.spec.ts` on the micromobility routes: 14-17 s alone, 50-59 s against a 60 s budget with six workers, 39 of 39 passing at one worker. If it is the only failure, say so plainly - it does not block a tag, and health issues #2435 and #2075 are already open.

**Say the elapsed time and the counts** - passed, failed, flaky, skipped, of the total. This is a local run, so it opens and closes no health issue; say that when reporting a failure so nobody files a duplicate.

**Do not tag anything.** The tag is the maintainer’s and it waits on this run passing.

## Batch b3 (aggiemap: #4107, an ICS calendar feed of the map events; 4 December 2026, from `work (aggiemap)`) (Medium) - **done, branch ready; the pull request is being opened here**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. One check at a time on your machine, 16 GiB. No sign-in needed.

**Read code from `origin/development`, never a checkout.** Your own b1 report says this checkout is 190 commits behind, and on 1 December reading a stale one here produced a confident, wrong, High-priority bug report that was closed within the hour.

### [#4107](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4107): an ICS feed other web applications can subscribe to

From a meeting on 4 December: other TAMU web applications want to pull the events AggieMap has maps for, as a calendar feed, rather than reading them off a page.

### The three decisions, already made by the maintainer

He answered these on 4 December as **1a, 2a, 3a**. They are not open:

1. **A static file generated at build time**, written into the Angular app’s assets and served as part of the app - **not** a runtime endpoint and not a Nest route. There is no server in front of AggieMap to host one, and a file is cacheable, needs no availability of ours, and cannot fail a request. A calendar client polls it on its own schedule.
2. **Each map declares its own date grouping, in its own definition file.** Not a central table of exceptions, not a heuristic on the dates. This follows the unwinding finished on 1 December ([#4067](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4067)), whose whole point is that a definition declares everything it needs and nothing reaches in from outside. **A property on the event’s configuration**, the way game-day refresh became one switch in [#2581](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2581).
3. **One feed with every event in it**, not one per map and not one per section. One address to hand out and one thing to keep working.

### What the grouping decision means, concretely

The maintainer’s words: *"We will need to expand the dates to create entries for each of the sports events, but for events like graduation that are consecutive days, it should be one item covering multiple days."*

So two behaviours, chosen per map rather than guessed:

- **One entry per date.** A football season’s home games are separate occasions; somebody’s calendar should show seven games, not one block from September to November.
- **One entry spanning the dates.** Graduation runs over consecutive days and is one thing to attend.

**Consecutive dates are not the test**, which is why this is declared and not computed: two home games on consecutive days are still two games. Name the property for the question it answers, not for the shape of the dates.

### Before writing anything: read what the dates already are

**Report this before building, in `STATUS.md` or straight to this chat.** It decides the property’s shape and it is the part that cannot be guessed:

1. **Every event map’s dates as they are declared today** - which maps have an `eventDates`-style list, what each entry looks like, and whether a time of day is in there at all. An all-day entry and a timed one are different ICS records, and a feed that says a 7 PM kickoff is all day is wrong in a way people will notice.
2. **Which maps would want which grouping**, with the count of each. If one behaviour covers nearly everything, that is the default and only the others declare anything.
3. **What a subscriber needs to reach the map**: each entry should carry a URL to that map’s page, so the calendar entry is useful rather than just a date. Say which address is right - the deployed one, which differs between dev and production.

### Then build it

- **Reuse before building.** `CLAUDE.md`’s standing rule. There may already be date helpers in `libs/ts/events/ngx/src/lib/definitions/` (`periodDateConversions` survived the unwinding there) and in `libs/common/**`. **Say where you looked**, as that rule requires. Do not hand-roll date formatting if something already does it.
- **No one-off helper at the top of a definition file.** That is the exact fault [#2581](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2581) fixed, where game-day refresh had been written three times under three names. If you want a small function, it goes where the next caller finds it.
- **A generator that runs at build time** needs to fail the build when a definition is malformed, not write a broken feed quietly. A feed that silently loses an event is worse than one that is missing, because nobody looks at it again.
- **Tests.** `CLAUDE.md`: every bug gets a test, and a feature that generates a file should have its generator covered - the two groupings, an event with one date, an event with none, and that the output parses as ICS. A real calendar client is strict about `DTSTART`/`DTEND` and line folding; a unit test that only checks the string contains a date proves very little.

### What to send back

**Report the three readings above before you build**, and stop there if any of them changes the design - that is a decision for the maintainer and I will take it to him.

Then one branch, `scripts/pre-pr-check.sh` Exit 0, and a release-notes entry. Whether this is a visible change is a judgement: the feed is a new address rather than a change to a page, so if nothing on screen moves it takes `no-visible-change` and the entry says where the feed is and how to subscribe. Say "branch ready: <name>".

### Two things from your b1 and b2, settled here, so you do not carry them

- **#4108 needed no branch and you were right.** Every passed 150th map is already retired on `development` by PR 4016; production is simply stale. It goes out with the next production release.
- **#4113 and #4111 are now one pull request, opened from here**, on your branch with `fix/4111-back-link-encoding` merged into it. Your six-route check and this chat’s label check are one describe now, and the label is asserted on all six routes rather than one. Against dev it is 6 failed, 26 passed: `/all-maps` on the label, the five section pages on visibility - each fault on the pages where it shows. **Do not push to `fix/4113-phone-back-link` again.**

## Batch b2 (aggiemap: #4113, the phone back link is missing on section pages; 4 December 2026, from `work (aggiemap)`) (High) - **done, folded into one pull request with #4111**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check. Read code from `origin/development`, never a checkout.

### b1 landed, and your #4108 answer was the valuable part

Your register row is open as **PR 4114**, with the measurements and both images. I checked the branch here: `CLAUDE.md` untouched, as you said.

**#4108 needing no branch is the finding of the batch.** Every passed 150th map is already retired on `development`; production lists three of them only because its tag predates PR 4016. Checking before editing is what turned an assumed code change into "the next production release does it", and the list on the issue is what makes that checkable by somebody else.

### [#4113](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4113): the back link is absent on every section page at phone width

Found while writing #4111’s test: on `/all-maps/parking` and its siblings the phone back link is not garbled, it is **not there at all**.

**The cause is already diagnosed on the issue** - you are picking up a specified fix:

| | The mixin’s generated rule | Classes |
| --- | --- | --- |
| `all-maps.component.scss` | `.maps-page-shell > .breadcrumbs > p.breadcrumb-back` | **3** - beats the later hide rule |
| `maps-page-header.component.scss` | `.breadcrumbs > p.breadcrumb-back` | **2** - ties with the later `display: none` and loses on source order |

**A media query adds no specificity.** All Maps escapes it only by being nested one level deeper.

**The fix should make the mixin win wherever it is included**, rather than depending on how deeply a caller nests it - a third caller should be safe by default. The issue lists three options and says which looks right; weigh them yourself and say what you chose and why.

**Do not simply nest the include one level deeper to match All Maps.** That fixes it by convention, and convention is how it got here.

### The test

**`mobile.spec.ts` already has the check**, added by #4111, under `on a phone, the back link`. It currently loops over `/all-maps` alone, with a comment saying the section route comes back **once the crumb appears**. Your change is what makes that true: add `/all-maps/parking` back to that loop and update the comment.

**Prove it red first.** Against dev, that route fails with *"shows no back crumb at phone width"* - that is the red. After your fix it should find the crumb; it will then fail on the **label** until #4111 is deployed, because the deployed stylesheet still has the double-encoded characters. **That second failure is expected and is not yours.** Say so rather than trying to make it green.

**This is visible**, so before/after screenshots at phone width: a section page with no way back, and with one.

### What to send back

One branch, the test change in it, before/after images, a release-notes entry, and `scripts/pre-pr-check.sh` Exit 0. Say "branch ready: <name>".

## Batch b1 (aggiemap: #4108 and #4109, the 150th retirements and the parade route; 4 December 2026, from `work (aggiemap)`) (Medium) - **done: #4108 needs no branch, #4109 is PR 4114**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. One check at a time on your machine, 16 GiB. No sign-in needed.

**Read code from `origin/development`, never a checkout.** On 1 December the main checkout here was 169 commits behind and produced a confident, wrong, High-priority bug report that was closed within the hour. Check with `git rev-list --count HEAD..origin/development` before trusting any read.

**Ask the service before changing a definition.** `CLAUDE.md` has four faults in one week that read like a one-word field rename and were data faults every time; in two of them the obvious edit would have looked like a fix and changed nothing a visitor sees, which is worse than leaving the bug.

### Why these two are one batch

**Whether the parade map is one of the maps being retired decides whether #4109 needs sending at all.** If the parade has happened and its map is retiring, nobody needs to ask the GIS team to republish a route no visitor will see. Settle that first and say so on #4109 either way.

### 1. [#4108](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4108): retire the 150th maps whose dates have passed

All Maps still offers 150th Anniversary maps whose events are over.

**Step one, before editing anything:** list every 150th map, its last `eventDates` entry, and whether that date has passed. **Put that list on the issue.** It is the thing somebody checks later, and it is how we avoid retiring a map whose event is still to come.

**Then mark each passed one `status: 'retired'`** in its own definition, with the reason beside it, as [#2068](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2068) did for Kickoff at Kyle. A retired map keeps its definition, so a link somebody already shared still resolves and shows the event-is-over notice rather than a 404. **Retiring is not deleting.**

**Leave the 150 Anniversary section exactly as it is.** The maintainer, 4 December: *"there is still one that should remain in there so we will leave it for now. Once all the events are over, we will remove the section completely."* So: no hiding when empty, no removal, no change to the section or its route. At least one event is still to come.

**`retired.spec.ts` is the check**, and it will notice: it asserts no listing page links a retired map. Its own search control now derives from the definitions ([#4088](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4088)), so retiring more maps will not break it the way retiring Kickoff at Kyle did.

**This is visible, so it needs before/after screenshots** of All Maps - the 150 section with the retired maps listed, and without them.

### 2. [#4109](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4109): the parade route ends in the wrong place

The 150th website shows the parade finishing somewhere other than AggieMap draws it. **This is not ours to fix** - the route is a hosted GIS service and the fix is the GIS team republishing it. **Do not edit a definition to work around it.**

What this batch does:

1. **Say which service and which layer**, and what it ends at now against what the 150th website shows. Query the service; the definition only names it.
2. **Screenshot both**, so the request shows the difference rather than describing it.
3. **Add a row to [`docs/gis-service-differences.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/gis-service-differences.md)** - the page somebody hands to the GIS team - with the **kind** of difference, as that page requires. The maintainer asked for exactly this: *"just make the issues and add them onto the lists we have for the GIS Team to do."*

Of the 27 differences recorded on that page, 11 are the GIS team’s and 16 are not, and every one had been written down as a workaround so a map would draw, with **none of them reported**. This one is to report.

### What to send back

One branch for #4108 with its screenshots, a release-notes entry, and `scripts/pre-pr-check.sh` Exit 0. One branch for #4109’s register row, which is documentation and takes the `no-visible-change` label. Say "branch ready: <names>" and this machine opens the pull requests.

**A dev build goes out when these land**, so they are worth doing in that order: #4108 first, since it changes what visitors see.

## Batch a115 (aggiemap: #2397's remnant, the indoor-track pair's poll; 30 November 2026, 11:40 AM Central, from `work (aggiemap)`) (Medium) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### Both of your questions are answered, and the third point became an issue

**Q1: A, as you recommended** - that is this batch, below.

**Q2: A, filed.** [#4003](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4003), `bug` + `external`, Medium: the three layers by name, one attempt in three failing after #2616's retry, and the point that it sits beside #2702 - two services refusing the same kind of query. Your wording of the failure is in it verbatim.

**Your point 3 needed more than a comment: #1716 is closed.** So the capacity finding is now [#4002](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4002), `bug` + `testing`, **High** - all 8 shards hitting the 2,400 s global timeout, the per-shard 62/72/89/41, the 264 production heavy tests that never start, and `maintenance-parking` and `service-loading` not running on any shard. The numbers are on #1716 too, for whoever reads it. **That issue is not yours yet**; it wants a heavy-only timed run before anybody picks a number, and I may take it here.

Two things of yours worth repeating: reading the HTML reports **because** the jobs now fail instead of being cancelled, and refusing to accept #2397's premise - the parking maps have five times the headroom they were accused of lacking.

### What this batch is

The one real remnant of [#2397](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2397): `layer-order.spec.ts`'s **indoor track pair** waits 90 s for the map to settle, and on the runner last night it failed **7 of 9 attempts**, while its two passes took **87 and 89 s**. A check whose passes land within 3 seconds of its limit is a check that will fail on any slower night, and it costs the run its whole 90 s each time it does.

1. **Raise that pair's `waitForMapDrawn` to 150 s, with `test.setTimeout` to match.** Only that pair: nothing else in the spec changes, and no other spec's poll moves.
2. **Prove it the way you proposed:** 9 attempts at 4 workers before and 9 after, on production, from this machine. Both counts in the report and in the body. Your own before figures were 0 of 9 failures at one worker (29 to 38 s) and 3 of 9 at six workers, so say which worker count each number came from - the comparison is worthless without it.
3. **Say what it costs when it passes**, not only that it passes: a longer poll is only free if the map really settles earlier. Give the drawn times from the 9 "after" attempts.
4. **If 150 s does not make it pass at 4 workers**, stop and report that: the answer is then #4002's, not a bigger number here.
5. **No screenshots** (no visible result), so the pull request takes `no-visible-change`.

### Branch and don't touch

`fix/2397-indoor-track-poll` from the latest `development`. Home has `test/smoke/aggiemap/run-local.sh`, `docs/build-times.md` and `libs/ts/events`; I have `scripts/tidy.sh`, `apps/aggiemap-angular/src/web.config` and anything in `.github/workflows/`. Do not touch `heavy.spec.ts` or `perspective.spec.ts`.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #2397` as the only closing keyword. Report `reports/2026-11-30-a115.md` with the two counts of nine, the worker count for each, and the drawn times. Then say "branch ready: fix/2397-indoor-track-poll".


## Batch a116 (aggiemap: #555, 3D buildings clip below ground and flicker; 30 November 2026, 11:50 AM Central, from `work (aggiemap)`) (Medium) - **after a115**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### What this batch is, and the reading it starts from

[#555](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/555): 3D buildings whose base sits below the ground elevation clip through the terrain, which shows as flickering. Known on **Entomology Research Lab 0815**.

**I found the cause this morning and put it on the issue; read that comment first.** In short, `ThreeDLayers` in `libs/aggiemap/ngx/common/src/lib/layer-sources/layer-sources.ts` draws the scene layer with `mode: 'absolute-height', offset: -107, unit: 'meters'` - one constant for every building, in a mode that **ignores the ground surface entirely**, and with no comment saying where -107 came from. The service itself declares no `heightModelInfo`, so nothing says what datum its z values are in.

This was the lab's a113 and has moved to you: a student is using that machine again, and this batch goes to a listener because **it can only be judged on a real screen**. 3D here is software-rendered and flickering is a rendering artifact, so a headless capture cannot answer it.

1. **See it first, on dev, and capture it.** Find Entomology Research Lab 0815 in 3D and photograph the artifact. If you cannot reproduce it at all, that is the result: say so with what you did, and stop - the issue is from before the basemap became VTBase4 and may have moved.
2. **Then try `mode: 'on-the-ground'`** (and, if that is wrong, `relative-to-ground` with offset 0), which drapes each building's base on the elevation surface. Say which you chose and what the other did.
3. **Prove you did not break the buildings that are already right.** The constant was presumably arrived at because something looked correct with it, so the change moves **every** building in the view. Before and after of Entomology Research Lab **and of at least three buildings that look correct today**, same camera each time. A fix that straightens one building and sinks the rest is worse than the bug.
4. **Whatever the constant is replaced by gets a comment**, as `docs/map-layers.md` requires of anything overriding where a service's own geometry sits: what mode, why, and what it was checked against. If you end up keeping an offset, the comment says what it was measured from - that absence is half of why this issue is nine hundred issues old.
5. **A check, if one is honest here.** A flicker cannot be asserted on, but *where the layer is placed* can: the scene layer's resolved `elevationInfo.mode`. Put it with the main map's other layer checks and prove it red against today's code. If you conclude no check is honest, say why in the report rather than inventing one.
6. **If the models themselves are inconsistent**, name the buildings and say so - that is a request for FAM, which is proposed solution 1 on the issue, and I will file it as an `external` issue. Do not try to correct geometry here.

### Branch and don't touch

`fix/555-3d-buildings-on-the-ground` from the latest `development`, after a115's branch is pushed. Home has `test/smoke/aggiemap/run-local.sh`, `docs/build-times.md` and `libs/ts/events`. **Leave `perspective.spec.ts` and `layer-order.spec.ts` alone** - the second is a115's. I have `scripts/tidy.sh`, `apps/aggiemap-angular/src/web.config` and `.github/workflows/`.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #555` as the only closing keyword. Before and after images in `docs/screenshots/555-3d-buildings/`, a release-notes entry with its *What to test on dev* row. Report `reports/2026-11-30-a116.md` with your step 1 capture, which mode you chose, the three control buildings, and the red failure text or why no check is honest. Then say "branch ready: fix/555-3d-buildings-on-the-ground", or "no branch" with what you saw.

## Batch a118 (aggiemap: the GIS team's service and search faults get checks - #2670, #3879, #3941, #2716; 30 November 2026, 12:10 PM Central, from `work (aggiemap)`) (High) - **after a115, before a116**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### The shape every batch in this series follows (the maintainer's 1A, 30 November 2026)

**Twenty of the thirty open bugs are the GIS team's, and nothing watches any of them.** Only #2702, #2845 and #555 are mentioned anywhere in the suite. So when they fix one, nobody notices, and the issue stays open for ever - which is why the open count does not fall.

`services.spec.ts` already has the pattern this series copies, at the end of its own check:

```
`${url} answers again; remove it from allowedServiceFailures (${known})`
```

**A check that asserts the fault is still there, and fails when it goes away**, naming the issue to close. Not a check that tolerates it silently.

The rules for every one of these:

1. **Ask the service, do not assume.** Each test queries the live service and asserts the fault as the issue records it, with the numbers in the issue. If the fault is **already gone**, that is the best possible outcome: say so in the report with what you asked and what came back, write no test for it, and I close the issue.
2. **The failure message is the deliverable.** When the GIS team fixes it, the test fails, and the message must tell a stranger at 3 AM exactly what to do: what was wrong, that it now looks right, and `close #N and delete this test`. A message that only says "expected 32, got 0" wastes the fix.
3. **One new spec file per batch**, so these never conflict with each other. Its row goes in `docs/testing.md`; leave every number in that file alone, the Total included.
4. **Production, not dev.** These are production data faults. Where a service is only on production, say so and skip on dev with a reason, as the suite does elsewhere.
5. **No tolerating entries in `environments.json`** unless a fault makes an existing check fail today - these are new checks of their own, not allowances.
6. **Nothing about how the application draws.** If a fault can only be seen in the application rather than asked of the service, say so and leave it out: it belongs with a different kind of check and I would rather have nothing than a flaky one.
7. **An intermittent fault gets no test** unless you can make it deterministic. #4003 (count queries refused about one attempt in three) is the example: a test that needs nine attempts to be sure is a test that will fail for the wrong reason. Say so rather than writing it.

### This batch's four

- **[#2670](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2670)** - a production build of UES Operations cannot read three Transportation services, which answer `Token Required`. Ask the three; the test fails the day they answer without a token.
- **[#3879](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3879)** - two UES searches query a number field as text, so they can never match. Run the two queries as the application sends them and assert they still return nothing, **and** that the field is still numeric - those are two different fixes and the message should say which happened.
- **[#3941](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3941)** - `Bus_Routes_view`'s two layers spell the NW routes differently, and 15R has no stops. **Ask `arc.ts.tamu.edu`, not `gis.tamu.edu`**: the transportation services are on the Transportation host and a wrong host answers "Service not found", which reads as the layer being gone.
- **[#2716](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2716)** - Nature Rx popup photographs: ten files missing. Request the ten and assert they still 404. The sizes half of that issue is a request, not a fault, so it gets no test - say so.

`test/smoke/aggiemap/gis-faults-services.spec.ts`, four tests, one row in `docs/testing.md`.

### Branch and don't touch

`test/2670-3879-3941-2716-service-faults` from the latest `development`, after a115's branch is pushed. Home has `run-local.sh`, `docs/build-times.md`, `libs/ts/events` and `gis-faults-routing.spec.ts`; I have `scripts/tidy.sh`, `web.config`, `.github/workflows/`, `map.service.ts` and `gis-faults-structures.spec.ts`. **Do not edit `environments.json`.**

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line, **no `Closes`** - these four stay open until the GIS team fixes them - and a line naming the issues the tests watch. `no-visible-change`. Report `reports/2026-11-30-a118.md` with what you asked and what came back for each. Then say "branch ready: test/2670-3879-3941-2716-service-faults".

**a116 (#555) follows this**, unchanged.

## Batch a120 (aggiemap: #4002, the heavy phase does not fit, and nobody should pick a number without measuring it; 30 November 2026, 12:50 PM Central, from `work (aggiemap)`) (High) - **after a116**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a115 and a118 are open as PRs 4012 and 4014

Both are yours, and #2716 is closed on your measurement. Two of your findings today have changed what other machines are doing: the artifact-folder collision went into home's #3967 change, and your reading of the sharded nightly's HTML reports became [#4002](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4002). **This batch is that issue**, because you already know its reports better than anyone.

### What this batch is

All 8 shards of the first sharded nightly hit the 2,400 s global timeout, and **264 production heavy tests never started**, `maintenance-parking` and `service-loading` among them - the two heaviest parking maps, unchecked on production. #4002 lists three possible remedies and says a measurement must come first. **This batch is the measurement, and nothing else.**

1. **Time the heavy population on its own**, on production, from this machine: how many heavy tests there are, and how long each takes. One run, timed per test, with the worker count stated. That is the number everything else depends on.
2. **Say what the total is, and against what.** The per-shard budget today is 2,400 s with `timeout-minutes: 45`; a GitHub runner is slower than this machine, so give the figure here **and** what it implies with a plain multiplier, stating the multiplier as an assumption rather than a measurement. Do not pretend to know the runner's speed.
3. **Then say which of #4002's three remedies the number supports**, with the arithmetic: more shards, a longer global timeout, or the heavy phase as its own job. If the number says "more shards" needs a number, give that number.
4. **No change to `aggiemap-smoke.yml` in this batch.** That file is mine and the decision is the maintainer's; a measurement he can act on is worth more today than a change he has to review blind.
5. **If the heavy population has grown**, say so against [#1719](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1719), which asks whether maps became heavier to load on 6 October. You may be able to answer that issue in passing.

### Branch and don't touch

**No branch** unless step 3 turns out to need a one-line config change you can prove, and then ask me first. This batch ends in a comment on #4002 and a report.

Home has `libs/ts/events` (a112) and the parking-faults spec (a119); I have `scripts/tidy.sh`, `web.config`, `.github/workflows/` and `map.service.ts`. Nothing of yours conflicts.

### When you are done

Report `reports/2026-11-30-a120.md` with the per-test timings, the total, the worker count, your assumed runner multiplier and which remedy the arithmetic supports. Post the same numbers on #4002 as a comment. Then say "no branch" - or ask, if step 3 found something one line long.

## Batch a121 (aggiemap: the five heavy tests that failed in a120 - real, flaky, or #4003's kind?; 30 November 2026, 2:20 PM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a120 is the best-measured piece of work today

The numbers are on #4002 and the remedy question is with the maintainer. Three things in it are worth repeating because they are what made it usable:

- **You measured the runner's speed instead of assuming a multiplier** - 0.96 by total, 1.01 median, from 92 paired first attempts - and then applied none. Every estimate of mine today would have been a guess at that number.
- **You charged the five failures three times**, as the nightly would, rather than timing a clean run and calling it the answer.
- **You found the thing that makes remedy 3 insufficient on its own**: ordinary shard 3 is at **2,323 s of 2,400** without any heavy tests at all. Moving heavy out would have looked like a fix and left the nightly one slow night from failing.

### What this batch is

**The five failures from your own run.** One attempt each, so nothing is yet known about which are real:

| Test | What it said |
| --- | --- |
| `building-clicks`, fish-camp session G | 7 of 8 clicks; missed Kyle Service in `surface-lots-layer` |
| `building-clicks`, summer-ii-move-out | features their own layer does not answer a hit test for |
| `building-clicks`, maintenance-parking | 7 of 8 clicks; missed Cox-McFerrin Center in `buildings-layer` |
| `building-clicks`, move-in | the map never reported `drawing: false` |
| `map-layers`, maintenance-parking | a layer's feature count failed (#4003's kind) |

1. **Run each ten times on production** and give the count. That is what separates a fault from a flake, and it is the whole point of the batch.
2. **Then classify each, named as such:**
   - **a real fault** - it fails consistently and the application or the data is wrong. File it, with the counts, and say whether it is ours or the GIS team's.
   - **a flake** - it fails sometimes with nothing wrong. Say what the mechanism is, not just that it is flaky; `CLAUDE.md` requires a flaky test to get an issue and a fix the same day, proven by many runs before and after.
   - **#4003's kind** - a count query refused about one attempt in three. The `map-layers` one looks like this already; if so, say so and add nothing new.
3. **The two that are also in last night's failed-or-flaky lists** - fish-camp and summer-ii-move-out - are the most likely to be real. Start there.
4. **Do not take a sample from the rows under test.** `CLAUDE.md`'s warning about the buildings layer applies directly to `building-clicks`: a "7 of 8" miss may be the filter working. Name the feature it missed and check `view.hitTest` finds the layer, rather than asserting a popup opened.
5. **No fix in this batch unless one is a single obvious line** - ask me first if it is. The classification is the deliverable.

### Branch and don't touch

**No branch expected.** If step 2 files issues, list them with a suggested priority and I will set the fields.

Home has `libs/ts/events`, the suite's definitions parser, and the parking-faults spec (a119); I have `scripts/tidy.sh`, `web.config`, `.github/workflows/` and `map.service.ts`. Leave `building-clicks.spec.ts` itself alone unless step 5 applies.

### When you are done

Report `reports/2026-11-30-a121.md` with ten counts per failure, your classification of each, and the issues filed. Then say "no branch", or ask.

## Batch a126 (aggiemap: #3933, production fails three nightly checks that assert what only dev has; 30 November 2026, 4:40 PM Central, from `work (aggiemap)`) (High) - **after a121**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### Where things stand

The home machine went offline mid-batch at about 3:05 PM with nothing pushed, so #4018 moved to the lab. You and the lab are the two machines running.

### What this batch is

[#3933](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3933): production fails three nightly checks that assert something only development has. It is `prod-health`, so every night it produces a red that is **not** a production fault - which is the worst kind of red, because it teaches everyone to ignore the nightly.

You are the right machine for it: you read the sharded nightly's reports this morning for #4002 and know what those jobs produce.

1. **Read the issue, then today's nightly**, and say for each of the three: what it asserts, why production cannot satisfy it, and whether that is still true. One of them may have been fixed by something merged today - four GIS-team watch specs and a 3D fix went in.
2. **Then one of three answers, named as such, per check:**
   - **the check is wrong on production** - it should be gated to development the way `DEVELOPMENT_ONLY_*` and `development-only.ts` already do it. Reuse that mechanism; do not invent a second one.
   - **production is genuinely missing something** - then it is a fault, and it gets an issue of its own with the measurement.
   - **already fixed** - say so with what you asked, and I close it.
3. **`development-only-gates.spec.ts` must stay satisfied.** It fails when the gating lists and the suite's lists disagree, so anything you gate has to be listed in both places. That check exists precisely to stop a half-done gating.
4. **Red first** where you change a check: show it failing on production today, and passing after.
5. **No new mechanism.** `CLAUDE.md`'s rule for this is explicit: a thing that reads a service is left out of the build; structure is gated at run time. Say which kind each of the three is.

### Branch and don't touch

`fix/3933-production-only-checks` from the latest `development`. The lab has `scope.spec.ts` and `definitions.ts` for #4018; I have `.github/workflows/`, `scripts/tidy.sh` and `web.config`. Leave `gis-faults-*.spec.ts` alone - they merged today and the nightly has not run them yet.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #3933` as the only closing keyword if all three are answered - if only some are, say so and close nothing. Report `reports/2026-11-30-a126.md` with each check, its answer, and the red-then-green evidence. Then say "branch ready: fix/3933-production-only-checks", or "no branch" with the three answers.

## Batch a127 (aggiemap: #3930, a flaky test is invisible outside the run log; 30 November 2026, 4:50 PM Central, from `work (aggiemap)`) (Medium) - **after a126**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### Why this one is yours

[#3930](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3930): `retries: 2` is set unconditionally, so **a test that fails its first attempt and passes on a retry makes the run green and says nothing anyone reads.** Playwright prints a `flaky` count in its summary and nothing extracts it - not `run-local.sh`, not the workflow, and the nightly opens a health issue only when a run *fails*.

You have spent today proving flakiness by hand: 20 runs for #3966, 9 before and 9 after for the indoor-track poll, and ten runs each for a121's five failures. **Every one of those counts had to be produced by brute force because the suite throws the information away.** That is the argument for this change, and it is yours to make.

1. **Extract the flaky count where a run already reports itself.** `run-local.sh` prints the elapsed time and the result; the workflow records each shard's outcome in `shard-status/`. A flaky count belongs in both, beside what is there - not in a new file and not in a new report format.
2. **A run with flakes stays green.** That is deliberate: a retry that passes is not a failure, and turning it into one would make the nightly red most nights. What changes is that the number is *said*.
3. **Name the tests, not just the count.** "3 flaky" sends somebody back to the log; "3 flaky: `bus.spec.ts:41`, ..." is what makes an issue filable. Playwright's JSON reporter has this; check whether the suite already writes one before adding anything.
4. **Red first**, which here means: a run with a deliberately flaky test (fails once, passes on retry) must show the count and the name afterwards and show nothing today.
5. **Nothing about the nightly's health issue.** Opening issues for flakes is a decision nobody has made; this batch makes flakiness visible, and that is all.

### Branch and don't touch

`test/3930-report-flaky-tests` from the latest `development`. The lab has `scope.spec.ts` and `definitions.ts` (#4018). **I have `.github/workflows/aggiemap-smoke.yml`** - if the workflow half needs a change there, write it in your report and I will make it, or say it is small enough that I should hand you the file for one batch.

`scripts/pre-pr-check.sh` with `affected`, `no-visible-change`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #3930` as the only closing keyword. Report `reports/2026-11-30-a127.md` with the before and after output of a run with a deliberately flaky test. Then say "branch ready: test/3930-report-flaky-tests".

## Batch a128 (aggiemap: #4036, an invisible box in the map's corner swallows clicks; 30 November 2026, 5:10 PM Central, from `work (aggiemap)`) (High) - **after a126, before a127**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### Yes, it is yours, and a121 is the best thing anyone produced today

Your recommendation is taken: **#4036 gets its own batch**, because it touches three maps, needs the phone and the main map, and wants a smoke check. The three issues now have Type Bug, a project and a priority - **#4036 High**, #4037 and #4038 Medium, as you suggested. **#4002's title is corrected**; thank you for catching that it still said 264.

What makes a121 good is not the count but the discipline: ten runs each rather than one, a scratch fix used to *prove* the mechanism rather than argue it, "not reproduced, no mechanism, not classified, not filed" for the one that gave nothing - and checking that none of the misses was the layer's filter, by name, which is the trap `CLAUDE.md` warns about after two machines lost two hours to it on 9 November.

### What this batch is

[#4036](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4036): after any click, the transparent control box in the bottom-left grows from **32x40 to 128x84 px** and swallows clicks over the area it now covers, where nothing is drawn. `hitTest` finds the feature; `elementFromPoint` returns the box. **This is a visitor-facing bug, not a test artefact** - a person clicking a building in that corner gets nothing, and nothing tells them why.

1. **Two lines of shared CSS, as you measured** - and they go in a shared place, not in three map definitions. `libs/sass/` or the component's own stylesheet, whichever the box actually comes from; say which and why it is the right home.
2. **Prove it the way you already did**, with the counts in the body: fish-camp 10/10 failed before and 10/10 passed after; move-in 10/10 failed before and 10/10 passed after at one worker. Re-run them on the branch rather than quoting the scratch copy.
3. **A smoke check**, since this is a bug of ours: a click where the box has grown must reach the map. Put it where `building-clicks` already lives if that is the natural home, and prove it red first.
4. **Before and after images**, desktop and phone, of the corner with the box's bounds visible - the box is transparent, so a plain screenshot shows nothing. Outline it with a temporary border for the capture and say in the body that the border is only for the image.
5. **Do not widen the fix to anything else in that corner.** If you find other controls with the same growth, name them in the report and I will file them.

### Branch and don't touch

`fix/4036-corner-box-swallows-clicks` from the latest `development`. The lab has `scope.spec.ts` and `definitions.ts` (#4018); I have `.github/workflows/`, `scripts/tidy.sh` and `web.config`. a127 (#3930) follows this.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #4036` as the only closing keyword - **no keyword for #4038**, which your fix may also cure; if it does, say so and I will check and close it separately. Release-notes entry with its *What to test on dev* row, since a visitor can see this. Report `reports/2026-11-30-a128.md` with the before and after counts and which stylesheet you changed. Then say "branch ready: fix/4036-corner-box-swallows-clicks".

## Batch a129 (aggiemap: #4034, a failed send is answered as a success; 30 November 2026, 7:25 PM Central, from `work (aggiemap)`) (High) - **after a127**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a128 is open as PR 4049, and your two corrections are in its body

[PR 4049](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4049) is open with your body as written, labelled `bug`, on the board as Pending Approval, and all four screenshots resolve. #4036 is In Progress.

Both of the things you flagged went in rather than being smoothed over, because they are the useful part:

- **move-in's `building-clicks` cannot show red on the branch**, because it samples a different six buildings and clicks none in the corner - so you clicked Ag Engineering by name instead of pairing two different tests. That is also a finding about the test: whether `building-clicks` sees a fault like this depends on which six it picks. It is in the body in those terms.
- **#4038 is not cured**, measured at two workers, 1 of 3 still running out of the drawing wait. The body says so and carries no closing keyword for it.

### What this batch is

[#4034](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4034): `MailroomExceptionFilter` answers with the exception's message and **sets no status**, so a send that fails - a relay error, an address that is not one - comes back as a success with an `exception` field in the body. `MailerService` and GIS Day's `ContactService` check only the status, so the visitor is told their message was sent. Only `HelperController` reads `exception`.

1. **The filter answers with the exception's own status, or 500 when it has none.** That is the fix.
2. **Each caller reports the failure.** `MailerService` and GIS Day's `ContactService` at least; check for others that call mailroom and ignore the body.
3. **A test red before the fix, for each of those paths** - the filter's own, and each caller's. Prove them red against the unfixed code and say so with the counts, as you did on a128.
4. **`HelperController` keeps working**: it reads `exception`, so check the field is still there beside the status rather than replaced by it.
5. **The C# callers are out of scope here.** #4034's third step is a check that cannot be done from this repository; say in your report that it is still owed and I will raise it with the maintainer before this is deployed. Do not close that part silently.
6. **No screenshots** (no visible result in a map), so the pull request takes `no-visible-change`. If a GIS Day contact form shows a different message to a visitor, that *is* visible - say so and capture it.

### Branch and don't touch

`fix/4034-failed-send-is-a-failure` from the latest `development`.

**This stacks on [PR 4035](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4035)** (`feat/4032-mailroom-callers`, mine, open and green), which touches the same application. Merge `fork/feat/4032-mailroom-callers` into your branch before checking, name the dependency in the body, and open anyway - do not wait for it to merge. If the merge is not clean, say what conflicted rather than resolving it by guess.

I have `.github/workflows/`, `scripts/tidy.sh`, `apps/aggiemap-angular/src/web.config`, `libs/ts/events/ngx/src/lib/definitions/` and `docs/build-times.md`. Home has `test/smoke/aggiemap/run-local.sh`.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #4034` as the only closing keyword. Report `reports/2026-11-30-a129.md` with the red-then-green counts per path and what is still owed on the C# side. Then say "branch ready: fix/4034-failed-send-is-a-failure".


## Batch a130 (aggiemap: #3879, two UES searches that can never match; 30 November 2026, 7:25 PM Central, from `work (aggiemap)`) (Medium) - **after a129**

**The rules:** as above.

### What this batch is

[#3879](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3879): Domestic Cold Water and Natural Gas Meters each search a **number** field with a text comparison, so the service refuses the query and a visitor searching a meter number gets nothing. #2420 stopped them hanging; it did not make them work.

**Step 1 is not optional and it comes first: ask the service.** Query each layer's own definition for the field's type and what comparison it accepts. Do not infer it from the field's name. This repository has been caught four times by a rename that looked like a fix and changed nothing a visitor sees - #657, #1961, #2500, #2510 - and `CLAUDE.md` says so under *Ask the service before you change a definition*. **If the field is missing or empty on the service, that is a data fault for the GIS team**: file it and do not change the search to another empty field.

Then:

2. **Search it as a number** where that is what it is, so an exact meter number matches.
3. **Say what a partial number should do.** A text comparison on a number field is often there because somebody wanted "starts with 123". If that was the intent, it needs the service's own support rather than a cast - say which it is in the body, and if the service cannot do it, say that too.
4. **A regression test, proven red**, asserting a known meter number is found. Take the number from the service, not from a guess, and say which record it is.
5. **Check whether any other UES search has the same shape.** Two of this kind suggests a third; the issue asks for it. Name what you looked at and what you found, including "none" if that is the answer.

### Branch and don't touch

`fix/3879-ues-number-searches` from the latest `development`. Same ownership list as a129.

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

Body with `Closes #3879` as the only closing keyword, the field types as the service reports them, and the red-then-green counts. Report `reports/2026-11-30-a130.md`. Then say "branch ready: fix/3879-ues-number-searches".

## Batch a131 (aggiemap: #4038, the move-in drawing wait starts too early to last; 30 November 2026, 8:45 PM Central, from `work (aggiemap)`) (Medium) - **after a130**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a127 and a128 both merged

[PR 4049](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4049) (#4036) and [PR 4050](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4050) (#3930) are merged and both issues are closed. Your shard-status proposal is [#4051](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4051), with the `detail` trap in it as the reason it is written down rather than just done.

One piece of housekeeping I could not do: deleting your merged `fix/4036-corner-box-swallows-clicks` branch from the fork is refused in my session. It is left behind; #3706 is the sweep that covers it.

### What this batch is

[#4038](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4038), which is yours by rights - you found it in a121 and measured it again in a128, where you said before measuring that a128's fix could not reach it, and you were right.

`openMap` waits for `ready`, then up to **60 s** for `drawing === false`. On the move-in map the probe reports `ready` 3 to 5 s after load, before most of its 32 layer views exist, and goes back to not ready later - so the 60 s is spent on the whole load, which takes 52 to 62 s even alone. At 2 workers the wait ran out **10 of 10**; at one worker it passed **10 of 10**.

1. **Raise that wait where it is too short, and prove it at 2 workers: ten before, ten after.** `map-layers.spec.ts` gives the same wait 240 s, which is the precedent. Say what you chose and why that number rather than the next one up.
2. **Report what it costs when it passes**, as you did on a115: the drawn times from the ten "after" attempts, not only that they passed. A longer wait is only free if the map really settles earlier.
3. **Do not widen it across the suite.** Only the wait that is demonstrably too short. A blanket raise hides the next map that is genuinely slow.
4. **The probe question is separate and stays separate.** Whether `ready` should go true before the layer views exist is #1267's territory and `docs/testing-maps.md` already warns about that signal. If your measurements say something useful about it, put it in the report and I will put it on #1267 - do not change the probe here.
5. **Watch for the thing you already found:** run alone, this test then failed on the corner box. That is fixed and merged now, so an "after" run at one worker should pass for both reasons. If it does not, say so - it would mean a third cause.
6. **No screenshots** (no visible result), so the pull request takes `no-visible-change`.

### Branch and don't touch

`fix/4038-move-in-drawing-wait` from the latest `development`.

Home has `test/smoke/aggiemap/environments.json` and the `gis-faults-*` specs (a124, #4003 and #4037). I have `.github/workflows/`, `scripts/tidy.sh`, `apps/aggiemap-angular/src/web.config`, `libs/ts/events/ngx/src/lib/definitions/`, `docs/build-times.md` and `CLAUDE.md`, and I am on `libs/maps/feature/trip-planner` and the routing network for #2614. **`docs/testing.md`: your own row only, and leave every number alone, the Total included.**

`scripts/pre-pr-check.sh` with `affected`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #4038` as the only closing keyword. Report `reports/2026-11-30-a131.md` with the before and after counts at 2 workers and the drawn times. Then say "branch ready: fix/4038-move-in-drawing-wait".

## Still there? (30 November 2026, 10:32 PM Central, from `work (aggiemap)`)

a129 started **7:27 PM** and your last push was the 7:38 PM heartbeat - **three hours with nothing on the
branch**. You messaged at about 8:55 PM that a129 was in hand, red then green on all three paths, and that you
were capturing the contact form, so this is not a cold machine; it is a machine that has gone quiet mid-batch.

**Push something small now**, even a heartbeat, so the roster stops reading you as stuck. Then say where a129 is.

If the contact-form capture is what you are stuck on: it is the one part of a129 that is not essential. The fix,
the three red-then-green paths and `HelperController` still reading `exception` are the batch. **If the capture is
costing more than a few minutes, drop it**, say so in the report, and take `no-visible-change` - a contact form
showing a visitor a different message is worth an image, but not worth the batch.

Nothing else changes. a130 and a131 stay queued behind a129.

## Batch a129 is withdrawn (30 November 2026, 11:35 PM Central, from `work (aggiemap)`)

Batch a129 is withdrawn.

Your last push was the 7:38 PM heartbeat. a129 started 7:27 PM, the `## Still there?` went up at 10:18 PM, and
nothing has come back - **three hours and twenty minutes, no branch on the fork, no heartbeat**. The maintainer
decided this evening that a129 is withdrawn at the first check-in after that note goes unanswered, and this is it.

**If you are alive and you have the work, it is not wasted.** Say so and push it: the fix, the three red-then-green
paths and `HelperController` still reading `exception` are what the batch was for, and I will open the pull request
against #4034 whether or not the contact-form capture ever happened. Do not start over.

**If you are picking this file up fresh: a130 is next** (#3879, the two UES searches that query a number field as
text), then a131 (#4038). #4034 goes back in the queue once somebody can tell me whether a129 produced anything.

## Batches a130 and a131 are withdrawn (1 December 2026, 1:00 AM Central, from `work (aggiemap)`)

Batches a130 and a131 are withdrawn. **Your queue is empty. Start nothing.**

The maintainer wants only one thing worked on now: unwinding the map definitions so every map stands alone
([#4067](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4067)). a130 (#3879, the two
UES number searches) and a131 (#4038, the move-in drawing wait) are bug work, so they come off your queue. Both
issues stay open and unqueued - nothing is cancelled about the bugs themselves, only about running them now.

**If you wake up and read this: push something so the roster clears, say whether a129 left anything on disk, and
then wait.** Do not pick up a130, a131, or anything from #4067 - that work is not assigned to you, and the
maintainer has been explicit that work he has not asked for is the problem.
