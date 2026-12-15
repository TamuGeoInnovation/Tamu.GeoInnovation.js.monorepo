# Where the development GIS services differ from production

**This page exists so the GIS team can be told.** Every difference between the two servers is already
recorded in code - but only ever as a _workaround_, written so a map draws or a check passes. Once the
workaround is in, nothing remains that would make anybody report the difference, and roughly fifty of them
accumulated that way. This is the list someone can hand over.

Where the differences live in code:

| Where                                                                                                                                            | What it holds                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `READ_FROM_PRODUCTION_ON_DEVELOPMENT` in [`libs/aggiemap/ngx/common/src/lib/connections.ts`](../libs/aggiemap/ngx/common/src/lib/connections.ts) | Services a development build reads from production instead. Every row below.                                                                      |
| `allowed*Failures` in [`test/smoke/aggiemap/environments.json`](../test/smoke/aggiemap/environments.json)                                        | Known failures the smoke suite tolerates per environment. **Not yet swept into this page** - see [What is still missing](#what-is-still-missing). |
| [`athletics-dev-views.md`](athletics-dev-views.md)                                                                                               | The eleven athletics views, measured against production and **already taken to the GIS team**, with their answer. The model for this page.        |

`scripts/check-gis-differences.mjs` fails when a key is in `connections.ts` and missing here, so a
workaround cannot be added without its row. A row whose key has gone from the code is kept deliberately:
that is the history of a difference that was fixed.

## Not every difference is the GIS team's

Of the 33 entries, **16 are theirs and 17 are not.** Handing over the raw list would report four retired
2026 events as data faults and bury three real ones among a dozen "please publish this on development"
requests.

| Kind                                                                           | Count | For the GIS team?                          |
| ------------------------------------------------------------------------------ | ----- | ------------------------------------------ |
| [Schema divergence](#schema-divergence)                                        | 5     | **Yes - a fault**                          |
| [Broken or empty data](#broken-or-empty-data)                                  | 4     | **Yes - a fault**                          |
| [Out of date on both](#out-of-date-on-both)                                    | 1     | **Yes - a fault**                          |
| [Missing the data a change needs](#missing-the-data-a-change-needs)            | 2     | **Yes - a request to publish a field**     |
| [Permissions](#permissions)                                                    | 4     | **Yes - a request to publish or unsecure** |
| [Not published on development](#not-published-on-development)                  | 12    | A request, not a fault                     |
| [Ours: names the server no longer uses](#ours-names-the-server-no-longer-uses) | 1     | **No - ours to fix**                       |
| [Retired](#retired)                                                            | 4     | **No - not theirs at all**                 |

**Reported?** says whether the GIS team has been told. It starts at **unknown** for everything except the
athletics views, because this page was written from the repository and the repository cannot see what was
said in a meeting. Correct a row to **yes** with a date when you know; do not read **unknown** as "nobody
has mentioned it".

## Schema divergence

The service exists on both and its schema differs, so a build reading development gets wrong or empty
results rather than an error. These are the ones most worth reporting: they are invisible until a map is
looked at.

| Key                                      | What differs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Measured    | Issue                                                                                    | Reported? |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------- | --------- |
| `tsParkingLotsUrl`                       | Layer 6 has the space counts as `GIS.TS.SpacePnt_Count.*`, where the parking search and drive directions read `GIS.TS.SPC_PNT_CNT.*`. The other seven layers match production field for field. **Since 7 December 2026 layer 6 is not published on development at all** ([#4144](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4144)); the GIS team say that when it is, it will join `TS.SPC_PNT_CNT` ([#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143)), which would end this row.                                                                                                                                                                                                                                                                                                               | 8 Nov 2026  | [#2756](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2756) | unknown   |
| `businessParkingUrl`                     | Published split by category - BusinessParking 1 and 2 - where production has one layer that the definitions filter into two map layers. So on development one lot layer of the map selected nothing.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | 23 Nov 2026 | [#3358](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3358) | unknown   |
| `contractorParkingUrl`                   | The same, as ContractorParking 0 and 1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | 23 Nov 2026 | [#3358](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3358) | unknown   |
| `freshmanParkingUrl`                     | The same, as FreshmanSelectableParking 0 and 1. Also the cause of the empty freshman legend ([#3271](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3271)).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | 23 Nov 2026 | [#3358](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3358) | unknown   |
| `vendorParkingUrl`, `businessParkingUrl` | `LotType`, which the renderers and both maps' filters key on, is in **three different states**. On production (`VendorParking/0`, `BusinessParking/1`) it is **not in the layer's field list**, `outFields=*` returns 48 attributes **none of them `LotType`**, and `outFields=GIS.TS.ParkingLots.LotType` answers **400 "Failed to execute query"** - yet a `where` on it works: vendor's two filters answer 56 and 6 lots, business's 90 and 7. On development it is listed on both every time: **`VendorParking/0` gave 50 fields including `TS.ParkingLots.LotType` on 10 of 10 reads on 15 December 2026**, the half-answers of [#4150](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4150) having been a stale copy on one of the two Dev machines, now closed. **The production half stands**: production will filter on the field but will not list it or return it, which is why no lot's type can reach the browser. | 8 Dec 2026  | [#1981](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1981) | unknown   |

## Broken or empty data

The service answers, and what it returns cannot be drawn.

| Key                          | What differs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Measured   | Issue                                                                                    | Reported?                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------- | ---------------------------- |
| `constructionUrl`            | No hosted view; its `TS/TSConstruction` MapServer answers queries **without geometry**, so a map reading it would draw nothing. The same fault retired production's copy.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 8 Nov 2026 | [#2756](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2756) | unknown                      |
| `inforUrl`                   | `FCOR/MapInfo_20190529` has **no layers**, so every layer of it answers 404.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | -          | [#2744](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2744) | unknown                      |
| `accessibleUrl`              | `FCOR/ADA_120717` likewise: layer 0 answers 404 "Layer not found".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | -          | [#2744](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2744) | unknown                      |

## Out of date on both

Not a difference between the two servers: both publish the same thing, and what they publish no longer matches what
the event's own organisers say. No build reads it wrongly, so nothing in the code records it, and it is reported only
because somebody compared the map with its source.

| Key                    | What differs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Measured   | Issue                                                                                    | Reported?                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------- | --------------------------- |
| `aggieFamilyParadeUrl` | Layer 1, Parade Route, ends near College Station City Hall, and layer 0's "Parade End" point names City Hall. The [150th website](https://150.tamu.edu/events/aggie-family-parade.html) says the parade "concludes at lot 47", and its map ends it at the Bonfire Memorial. Measured from the route's last vertex: Lot 047 1,038 m away, the Bonfire Memorial 874 m. Both servers return the same route, last edited 28 July 2026. Images: [AggieMap](screenshots/4109-parade-route/aggiemap-production.png), [the 150th website](screenshots/4109-parade-route/150th-website.png). | 4 Dec 2026 | [#4109](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4109) | no - this row is the report |

## Missing the data a change needs

The service answers and the map draws. What is missing is a field a planned change needs, so the change cannot start.

| Key      | What differs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Measured   | Issue                                                                                    | Reported? |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------- | --------- |
| `poiUrl` | Layer 0 is published as **Statues** and holds 45 features. Its `Type` field is filled on all 45 and carries **two values**: Statue (40) and "Point of Interest" (5). Those five are the Appelt Visitor Center, Wright Gallery, the Century Tree, The Seal and Military Walk - five kinds of thing under one label. Drawing a point of interest by what it is needs a real category per row, and no other field carries one: `name`, `keywords` and `images` are free text. **This comes first**: the icon work below cannot start until the types exist. Unchanged when counted again over every row on 8 December. | 8 Dec 2026 | [#4110](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4110) | unknown   |
| `poiUrl` | **The republish, after the types.** Layer 0's renderer is `simple`, one 4 pt circle for every feature, so the map cannot tell a statue from a gallery. Once each row has a real type, the request is to republish with a picture marker per type, each declaring its image's real size (see below). A separate row because it has a different owner and comes later: the Icon team draws against the types first.                                                                                                                                                                                                   | 8 Dec 2026 | [#4110](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4110) | unknown   |

**Declare each image’s real size when republishing.** The athletics services declare 25×25, 23×23, 28×28 and 20×20 for images of 58×73, 60×73 and 32×40, so ArcGIS squashed every one by about a fifth and ten maps now carry an override to undo it ([#2492](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2492)). Saying it while a service is being republished costs nothing; saying it afterwards costs an eleventh override.

## Permissions

The service is there and a development build cannot read it.

| Key               | What differs                                                                                                        | Issue                                                                                    | Reported? |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------- |
| `fourHRoundupUrl` | Answers 499 "Token Required". Being on the development server is not enough - its view was, and still answered 499. | [#2695](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2695) | unknown   |
| `bikeMapUrl`      | Answers 499 "Token Required".                                                                                       | [#2744](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2744) | unknown   |
| `bikeRacksUrl`    | Answers 499 "Token Required".                                                                                       | [#2744](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2744) | unknown   |
| `natureRxUrl`     | Answers 499 "Token Required".                                                                                       | [#2630](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2630) | unknown   |

## Not published on development

A request rather than a fault: the service exists on production and has no counterpart on development, so
a development build reads production. Nothing is broken; those maps simply cannot be tested on development
against development's own data.

| Key                     | Issue                                                                                    | Reported? |
| ----------------------- | ---------------------------------------------------------------------------------------- | --------- |
| `accessibleParkingUrl`  | -                                                                                        | unknown   |
| `beefCattleUrl`         | -                                                                                        | unknown   |
| `familyWeekendUrl`      | -                                                                                        | unknown   |
| `fireSchoolUrl`         | -                                                                                        | unknown   |
| `gamesOfTexasUrl`       | -                                                                                        | unknown   |
| `maroonWhiteGameUrl`    | -                                                                                        | unknown   |
| `moveInParkingUrl`      | -                                                                                        | unknown   |
| `ms150Url`              | -                                                                                        | unknown   |
| `ringDayUrl`            | -                                                                                        | unknown   |
| `summerCommencementUrl` | -                                                                                        | unknown   |
| `tCampUrl`              | -                                                                                        | unknown   |
| `lactationRoomsUrl`     | [#1963](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1963) | unknown   |

## Ours: names the server no longer uses

**Not the GIS team's.** The difference between the servers is real, but nothing on their side is wrong: the
names are written into our code, and the fix is ours. Listed here because it reads exactly like a service fault -
the map draws its legend and no lots - and the first reading of it was filed as one ([#4138](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4138)).

| What                                                                                              | What differs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Measured   | Issue                                                                                    | Reported?                              |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------- | -------------------------------------- |
| The `GIS.TS.*` field names in the TS parking definitions, the parking search and drive directions | Since 7 December 2026 the development server reads the **GIS2** geodatabase, which names joined fields without the database part: `TS.Lot_Use.Vendor_Lot` where production still has `GIS.TS.Lot_Use.Vendor_Lot`. The code names the `GIS.` form, so on development every filter that uses one answers 400 and every popup field that names one is empty. With the prefix dropped, the seven development lot layers that exist return the same rows as production: Vendor 62, Media 35, Any Valid Permit 24, Retiree 44. Production moves to GIS2 later, so the code has to take **both** forms. The four services a development build reads from production (`tsParkingLotsUrl`, `businessParkingUrl`, `contractorParkingUrl`, `freshmanParkingUrl`) keep the old names on a development build, and work. Separately, `TS_GIS.dbo.LOTS.UB_Lot` in drive directions is published on **neither** server. | 8 Dec 2026 | [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143) | not applicable - the GIS team filed it |

## Retired

**Not the GIS team's, and must never be sent to them.** These are retired 150th-anniversary events with no
counterpart on development because there is no longer anything to publish. They are listed only so that
reading the code does not make them look like faults - which, in the source, they do.

| Key                   | Reported?      |
| --------------------- | -------------- |
| `kickoff150thUrl`     | not applicable |
| `kickoffAtKyleUrl`    | not applicable |
| `liveAtTheStationUrl` | not applicable |
| `spiritOf150WeekUrl`  | not applicable |

## Already answered by the GIS team

The eleven athletics views, measured 23 October 2026 and taken to the GIS team, who confirmed the views
are the intended final form and that production will be republished to match. The measurement and their
answer are in [`athletics-dev-views.md`](athletics-dev-views.md)
([#2143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2143),
[#2209](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2209)).


**The eleven TS parking lot layers missing from development since the GIS2 move**, reported 8 December 2026
([#4144](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4144)) and delivered by
15 December. The GIS team confirmed all eleven were republished and that the two Dev machines now match;
checked from outside their network the same morning, three reads each, counting object ids rather than
`returnCountOnly` ([#4147](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4147)):
**every layer answered its production count on every read** - `TS_Main/6` 235, `NightWeekendParking/0` 91,
`StaffSelectableParking/0` 113, `StudentSelectableParking/0` 64, `NewStudentConferenceParking/0` 34,
`SummerBreakParking/0` 65, `MaintenanceParking/1` 91, `Loading_Zones/1` 91, `VisitorParking/1` 27,
`MoveOutParking/2` 12 and `AVPVisBSUBVenNWRetNSCMed/6` 91.

They also asked us to stop reading `AVPVisBSUBVenNWRetNSCMed`, which they no longer maintain and republished
only so our Night Parking search would keep working. Sampling it on **production** while checking showed why
that is worth doing quickly: it answered **4 of 10** reads, the other six `Failed to execute query.`, where
`NightWeekendParking/0` answered 10 of 10. That is ours to fix rather than theirs
([#4205](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4205)).
**That is the shape every row above should reach**: measured, reported, answered, recorded.

## What is still missing

`environments.json` holds about **23** GIS-related `allowed*Failures` on development - `MapLayer` 7,
`BusRoute` 6, `Click` 5, `SearchSource` 2, `Popup` 2, `EmptyFilters` 1 - besides 92 build-banner
placeholders, which are not service differences. Each is a known failure the suite tolerates, which is the
same kind of silence this page exists to break, and none has been classified yet. The check does not read
them, so nothing forces that work; it is the remaining half of
[#3402](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3402).
