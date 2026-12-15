---
issue: 4205
title: Night Parking directions read a service that answers, instead of one that refuses most queries
testOnDev: |
  | Night Parking in Directions ([#4205](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4205)) | [dev.aggiemap.tamu.edu/map/d](https://dev.aggiemap.tamu.edu/map/d) | Open **Directions**, set the travel mode to drive and pick a **Night Parking** destination. It offers lots. Do it several times over: it should offer them every time, where on production before this it worked about four tries in ten and silently offered nothing on the rest |
---

### Night Parking directions read a service that answers, instead of one that refuses most queries

Planning drive directions to night parking on production worked about four times in ten. The other six it
offered nothing at all - no error, no empty-result message, just a source that returned nothing while the
other search sources carried on answering, which is the exact failure #1162 and #1122 were about.
([#4205](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4205))

The Night Parking source read layer 6 of `AVPVisBSUBVenNWRetNSCMed`, a combined service the GIS team no
longer maintain. They said so on 15 December 2026 while confirming an unrelated fix
([#4144](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4144)): they had
republished it only so this search would keep working, and asked whether we could read
`NightWeekendParking` instead. Sampling both on production the same morning, ten queries each, said why
that mattered more than tidiness:

| Layer | Answered | Refused |
| --- | --- | --- |
| `AVPVisBSUBVenNWRetNSCMed/MapServer/6` - what it read | **4 of 10** | 6, `Failed to execute query.` |
| `NightWeekendParking/MapServer/0` - what it reads now | **10 of 10** | 0 |

Both hold the same 91 lots, both publish the two fields this source asks for, and the service exists in the
right folder on both servers, so the change is one line. Nothing else about night parking changes: same
lots, same results, same place in Directions.

**There are no before and after images, and the reason is the fault itself.** A picture of a search that
works four times in ten would show whichever state it happened to be in, and the working state looks
identical before and after. The ten-read table above is the evidence.

**The new check asserts which service is read, rather than sampling it, and that choice was measured rather
than assumed.** A sampling check was written first and tried against the unfixed code: it failed at 7
refusals in 10, then **passed a retry minutes later at 10 of 10**, and passed again an hour afterwards at 20
of 20 - against the same broken service. The refusals come in windows lasting hours, not on a cycle inside
one sample, so a sampling check passes whenever it is asked in a good window, which reads as proof and is
not. `search-sources.spec.ts` now asserts that this source reads `NightWeekendParking` and not the
unmaintained service, which failed on every attempt before the fix and passes after it, and the suite's
existing per-source check still exercises the layer itself.

The expected layer name now accepts both servers' titles - development calls it *Night Privileges
5:00pm - 6:00am* and production *Night & Weekend Lots* - because nothing displays either string.
