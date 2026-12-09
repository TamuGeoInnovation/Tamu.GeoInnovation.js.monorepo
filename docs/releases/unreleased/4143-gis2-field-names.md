---
issue: 4143
title: The parking maps read development's renamed lot fields
testOnDev: |
  | Vendor Parking draws its lots again on dev ([#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143)) | [dev.aggiemap.tamu.edu/parking/vendor-parking](https://dev.aggiemap.tamu.edu/parking/vendor-parking) | Street and surface lots plus the Vendor Plus garages are drawn, not just a legend; clicking a lot opens a popup with its name and vendor notes. Reload it four or five times: dev answers with two different field lists, and the lots must draw on every load. **Checked on dev 8 December 2026**: 56 lots and 6 Vendor Plus on five consecutive loads, and the after image is in this entry. It could not be taken before the deploy, because a local build reads production's server, which still publishes the old names |
  | Retiree, Media and Any Valid Permit popups are filled on dev ([#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143)) | [dev.aggiemap.tamu.edu/parking/retiree-parking](https://dev.aggiemap.tamu.edu/parking/retiree-parking), [media-parking](https://dev.aggiemap.tamu.edu/parking/media-parking) | These lots already drew; a lot's popup now shows its name and notes instead of empty fields. The ten maps whose lot layers are missing on dev ([#4144](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4144)) still draw no lots, and cannot be checked until the GIS team publishes them |
---

### The parking maps read development's renamed lot fields

On 7 December 2026 the development GIS server moved to a new geodatabase, which names a lot's joined fields
`TS.Lot_Use.Vendor_Lot` where production still says `GIS.TS.Lot_Use.Vendor_Lot`. Every parking map names its fields
as production does, so on development Vendor Parking's filters failed and it drew a legend with no lots, and the
Retiree, Media and Any Valid Permit maps drew their lots but opened popups with every field empty. The map now
matches each configured name to the field the layer actually publishes, per layer, so one build is right on both
servers, and on production once it moves too. Nothing changes on production today.

Development's Vendor Parking layer also leaves `LotType` out of its field list on about half of its answers, while still
answering a filter on it ([#4150](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4150), for
the GIS team). A field missing from the list takes the prefix the layer gives the rest of its table, so the lots draw
on every load rather than on half of them.
([#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143))

The after images were taken on dev on 8 December 2026, after `768913bd1` was deployed there, at the same framing as the before images. Vendor Parking was loaded five times rather than once, because development’s layer leaves `LotType` out of its field list on about half of its answers ([#4150](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4150)), which is what made the lots draw on only some loads before the fix: 56 lots and 6 Vendor Plus on every one of the five.

| Before, on dev                                                                                                       | After                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| ![Vendor Parking on dev: the legend and no lots](../screenshots/4143-gis2-field-names/vendor-parking-before-dev.png) | ![Vendor Parking on dev: 56 lots and 6 Vendor Plus garages draw](../screenshots/4143-gis2-field-names/vendor-parking-after-dev.jpg) |
| ![Retiree Parking on dev: its 44 lots draw](../screenshots/4143-gis2-field-names/retiree-parking-before-dev.png) | ![Retiree Parking on dev: its 44 lots, now with their popups filled](../screenshots/4143-gis2-field-names/retiree-parking-after-dev.jpg) |
| ![Media Parking on dev: its 35 lots draw](../screenshots/4143-gis2-field-names/media-parking-before-dev.png) | ![Media Parking on dev: its 35 lots, now with their popups filled](../screenshots/4143-gis2-field-names/media-parking-after-dev.jpg) |
