---
issue: 3959
app: aggiemap
title: Six more maps open with their layers in view
testOnDev: |
  | Six more maps' framing ([#3959](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3959)) | [150th Kickoff](https://dev.aggiemap.tamu.edu/events/150th-kickoff), [GIS Day](https://dev.aggiemap.tamu.edu/events/gis-day), [Kickoff at Kyle](https://dev.aggiemap.tamu.edu/events/kickoff-at-kyle), [MS150](https://dev.aggiemap.tamu.edu/events/ms150), [Women's Basketball](https://dev.aggiemap.tamu.edu/events/womens-basketball) and [Indoor Track Parking](https://dev.aggiemap.tamu.edu/parking/indoor-track-parking), on a phone and a desktop | On a desktop, the parking of 150th Kickoff, Kickoff at Kyle and MS150 opens clear of the side panel, and GIS Day's garages wholly in view; on a phone, MS150's accessible parking, and the lots of Women's Basketball and Indoor Track, open in view. Until this release reaches production and the framing baseline is refreshed from it, the framing smoke check reports these maps at their new centres, which is expected (#1501) |
---

### Six more maps open with their layers in view

Six maps opened at a centre that cut off one of their own layers, though the zoom they open at would fit it. On a
desktop, the parking of 150th Kickoff, Kickoff at Kyle and MS150 ran under the side panel, and GIS Day's garages off the top. On a
phone, MS150's accessible parking and Indoor Track's lots ran off the right edge, and Women's Basketball's lots off the left. Each now opens
centred on what it shows, at the same zoom. The second of several such handfuls; the rest are listed in the issue.
([#3959](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3959), part of [#3907](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3907))

| | Before | After |
| --- | --- | --- |
| 150th Kickoff, desktop | ![150th Kickoff on a desktop, its parking under the side panel](../screenshots/3907-framing-second-batch/before-150th-kickoff-desktop.png) | ![150th Kickoff on a desktop with its parking clear of the panel](../screenshots/3907-framing-second-batch/after-150th-kickoff-desktop.png) |
| 150th Kickoff, phone | ![150th Kickoff on a phone](../screenshots/3907-framing-second-batch/before-150th-kickoff-phone.png) | ![150th Kickoff on a phone at its new centre](../screenshots/3907-framing-second-batch/after-150th-kickoff-phone.png) |
| GIS Day, desktop | ![GIS Day on a desktop, a garage cut off at the top](../screenshots/3907-framing-second-batch/before-gis-day-desktop.png) | ![GIS Day on a desktop with its garages, the CSG and the MSC in view](../screenshots/3907-framing-second-batch/after-gis-day-desktop.png) |
| GIS Day, phone | ![GIS Day on a phone](../screenshots/3907-framing-second-batch/before-gis-day-phone.png) | ![GIS Day on a phone at its new centre](../screenshots/3907-framing-second-batch/after-gis-day-phone.png) |
| Kickoff at Kyle, desktop | ![Kickoff at Kyle on a desktop, its parking under the side panel](../screenshots/3907-framing-second-batch/before-kickoff-at-kyle-desktop.png) | ![Kickoff at Kyle on a desktop with its parking clear of the panel](../screenshots/3907-framing-second-batch/after-kickoff-at-kyle-desktop.png) |
| Kickoff at Kyle, phone | ![Kickoff at Kyle on a phone](../screenshots/3907-framing-second-batch/before-kickoff-at-kyle-phone.png) | ![Kickoff at Kyle on a phone at its new centre](../screenshots/3907-framing-second-batch/after-kickoff-at-kyle-phone.png) |
| MS150, desktop | ![MS150 on a desktop, Lots 48 and 60 under the side panel](../screenshots/3907-framing-second-batch/before-ms150-desktop.png) | ![MS150 on a desktop with all its lots clear of the panel](../screenshots/3907-framing-second-batch/after-ms150-desktop.png) |
| MS150, phone | ![MS150 on a phone, its accessible parking off the edge](../screenshots/3907-framing-second-batch/before-ms150-phone.png) | ![MS150 on a phone with its accessible parking in view](../screenshots/3907-framing-second-batch/after-ms150-phone.png) |
| Women's Basketball, desktop | ![Women's Basketball on a desktop](../screenshots/3907-framing-second-batch/before-womens-basketball-desktop.png) | ![Women's Basketball on a desktop at its new centre](../screenshots/3907-framing-second-batch/after-womens-basketball-desktop.png) |
| Women's Basketball, phone | ![Women's Basketball on a phone, its lots off the left edge](../screenshots/3907-framing-second-batch/before-womens-basketball-phone.png) | ![Women's Basketball on a phone with its lots in view](../screenshots/3907-framing-second-batch/after-womens-basketball-phone.png) |
| Indoor Track, desktop | ![Indoor Track Parking on a desktop](../screenshots/3907-framing-second-batch/before-indoor-track-desktop.png) | ![Indoor Track Parking on a desktop at its new centre](../screenshots/3907-framing-second-batch/after-indoor-track-desktop.png) |
| Indoor Track, phone | ![Indoor Track Parking on a phone, its lots off the right edge](../screenshots/3907-framing-second-batch/before-indoor-track-phone.png) | ![Indoor Track Parking on a phone with its lots in view](../screenshots/3907-framing-second-batch/after-indoor-track-phone.png) |

"Before" is production; "after" is a development build of this change run locally, reading production's GIS services.
