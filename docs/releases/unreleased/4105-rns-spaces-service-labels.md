---
issue: 4105
title: RNS Spaces is drawn by its service, so its labels are the ones Transportation publish
testOnDev: |
  | RNS Spaces labels on the main parking map ([#4105](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4105)) | [dev.aggiemap.tamu.edu/parking/ts-main-parking](https://dev.aggiemap.tamu.edu/parking/ts-main-parking) | Zoom past 1:1200 into lot 104, lot 62 or lot 36b. Each stall's label runs along the stall, not across it, and no label sits on top of another. Garage spaces carry no labels |
---

### RNS Spaces is drawn by its service, so its labels are the ones Transportation publish

Megan McMullen reported that the RNS Spaces labels were not the labels Transportation Services maintain. They were not: the map carried 268 lines of hand-written label classes, and every fault came from that.
([#4105](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4105))

- A label symbol has one angle, so the classes chose between **four fixed angles** on `Rotation < 180` instead of using each stall's own rotation. Labels ran across the stalls rather than along them.
- Deconfliction was turned off on most classes, so labels drew **on top of one another**.
- The catch-all classes labelled anything with a space number, which includes about **1,060 garage spaces** stacked at one point, because nothing filtered them out.
- Several designations the service labels - visitor numbers, 30 minute, University Business, Police, RV - **had no class at all**.

None of that could be fixed by editing the classes. The service's labels are Maplex labels with Python label expressions, so the REST layer returns `labelingInfo: null` and a map's feature layer has nothing to inherit. The layer is now drawn by the server instead, which draws its labels too - rotated per stall, deconflicted, and filtered to the designations the service labels. Label changes made in ArcGIS Pro now appear when Transportation republish, with no change here.

**A side effect worth knowing:** the layer held about 45,000 points with no minimum scale, so the map kept every one of them at every zoom. A view over roughly 30,000 features never stops updating on ArcGIS 5.1 (#1867, #909). The map no longer holds any of them.

**The labels also had to be lifted above the lot fill.** A feature layer's labels are drawn in the view's own label pass, above every layer, so the hand-written ones showed wherever the layer sat. The server draws a map image layer's labels into the image, so they obey layer order like any other pixels - and the first attempt came back from the service correct and completely invisible, underneath the opaque Parking Lots fill. The layer now declares that it stays above Parking Lots, whatever order the map's layers finish loading in.

| | Before, on production today | After, with the fix |
| --- | --- | --- |
| Lot 104 | ![Lot 104's RNS labels overlapping in dense unreadable stacks](../screenshots/4105-rns-spaces-service-labels/before-lot-104.jpg) | ![Lot 104's RNS labels drawn along each stall and deconflicted](../screenshots/4105-rns-spaces-service-labels/after-lot-104.jpg) |
| Lot 62 | ![Lot 62's DEPT RESERVED labels horizontal across diagonal stalls and overlapping each other](../screenshots/4105-rns-spaces-service-labels/before-lot-062.jpg) | ![Lot 62's labels running along the stalls with no overlap](../screenshots/4105-rns-spaces-service-labels/after-lot-062.jpg) |
| Lot 36b | ![Lot 36b's space numbers stacked over one another at one angle](../screenshots/4105-rns-spaces-service-labels/before-lot-036b.jpg) | ![Lot 36b's space numbers placed on their own stalls](../screenshots/4105-rns-spaces-service-labels/after-lot-036b.jpg) |
