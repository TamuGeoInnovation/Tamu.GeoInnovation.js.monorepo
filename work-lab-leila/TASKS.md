# work-lab-leila: current tasks


## Batch L2 (aggiemap: [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143), the GIS2 field names; 8 December 2026, from `work (aggiemap)`) (Urgent) - **next**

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

## Batch L1 (aggiemap: #4110, the Points of Interest icons; 4 December 2026, from `work (aggiemap)`) (Medium) - **after L2**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. One check at a time on your machine, 16 GiB. No sign-in needed.

**Read code from `origin/development`, never a checkout.** On 1 December the main checkout here was 169 commits behind and produced a confident, wrong, High-priority bug report that was closed within the hour. Check with `git rev-list --count HEAD..origin/development` before trusting any read.

**Ask the service before changing a definition.** `CLAUDE.md` has four faults in one week that read like a one-word field rename and were data faults every time; in two of them the obvious edit would have looked like a fix and changed nothing a visitor sees, which is worse than leaving the bug.

### Welcome back

This machine was stopped on 30 November because a student was on it. The maintainer says it is available again as of 4 December. Nothing from before is still live; start here.

### [#4110](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4110): Points of Interest should be drawn by type

Today POI markers are one symbol for every kind of thing. They should carry an icon that says what each one is.

**Two other teams do the work, in order, and neither step is ours:** the Icon team draws the icons, then the GIS team republishes the POI service with them as its symbology. AggieMap then draws them with no change here, because **a layer’s symbology comes from its service** ([`docs/map-layers.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/map-layers.md)). **Do not hard-code icons in a definition** - that is how 95 unexplained symbol overrides accumulated ([#1028](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1028), [#1508](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1508)).

### What this batch produces

**The list the Icon team draws against, taken from the service rather than from anybody’s idea of what a POI is:**

1. Find the POI layer and the field that holds its type.
2. Query the distinct values of that field **with a count of each**, across the whole layer.
3. Put that table on the issue.

**Take every row and report each population separately** - do not sample. `CLAUDE.md` records two machines spending two hours proving the buildings layer could not be clicked, because each took the first features of a query, which answers in `objectid` order, and the low ids were exactly the rows the layer’s filter exists to remove.

**If the type field is missing or mostly empty, that is the finding** - a data fault for the GIS team, and the Icon team has nothing to draw against until it is fixed. Say so plainly rather than choosing a different field that looks close.

**Then add a row to [`docs/gis-service-differences.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/gis-service-differences.md)**, the page handed to the GIS team, recording the republish request and its kind. The maintainer: *"just make the issues and add them onto the lists we have for the GIS Team to do."*

### One thing to check while the service is being looked at, because it has cost us before

**Icons taller than wide get squashed when a service declares a square size.** That is [#2492](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2492): the athletics services declare 25x25, 23x23, 28x28 and 20x20 for images of 58x73, 60x73 and 32x40, so ArcGIS squashed every one by about a fifth, and ten maps now carry an override to undo it.

**So say in the request that the POI markers must declare each image’s real size.** Saying it while the service is being republished costs nothing; saying it afterwards costs an eleventh override.

### What to send back

One branch with the register row - documentation, so the `no-visible-change` label - and `scripts/pre-pr-check.sh` Exit 0. The type table goes on the issue, not in the branch. Say "branch ready: <name>".

## STOPPED: the student is on this machine (30 November 2026, 5:35 PM Central, from `work (aggiemap)`) - **LIFTED 4 December 2026; the machine is available. Kept for the record only.**

**Do nothing. Take nothing from this file. Start no check, no smoke run and no container.**

The maintainer's instruction: *"please stop using the lab computer. The student is getting on. Cancel the work
that is there, any builds, and re-assign the work elsewhere."* This is the **second** pause today and the third
this week, so treat unavailable as this machine's normal state.

If anything of yours is still running, end it and remove its container - find it by its **volume**, never by
name or uptime, and remove only your own. Then write `work-lab-leila/STATUS.md` to say you have stopped, push
that, and stay quiet.

### Withdrawn and reassigned

| Batch | What | Where it went |
| --- | --- | --- |
| a124 | does [#3967](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3967)'s fix cover the clone step? | `work (aggiemap)` |
| a125 | [#4018](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4018), quick scoping's silent skip | `work (aggiemap)` |

**If you finished either before this arrived**, push the report and say so, and it will be used rather than
redone. Otherwise nothing of yours is outstanding and nothing is waiting on you.

**No builds either.** `useLab: false` stands in `azure-pipelines.yml`, and nothing should be pointed at this
machine's agents until the maintainer says so: a build sent there queues for ever at zero seconds with nothing
failing ([#2901](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2901)).

## All other work is cancelled: only the definitions unwinding (1 December 2026, 1:05 AM Central, from `work (aggiemap)`)

**Your queue is empty. Start nothing.**

The maintainer, 1 December 2026: *"I want all other work cancelled so we are only work on unwinding across all
machines."* The one thing being worked on is making every map definition stand alone
([#4067](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4067), with #4069, #4070,
#4071 and #4073). **It is not assigned to you unless a batch below says so.**

Bugs are not cancelled as issues - they are off the queues. Nothing is to be picked up from the issue list, from
#4067 or its children, or from a batch written before this note. Wait for a batch.
