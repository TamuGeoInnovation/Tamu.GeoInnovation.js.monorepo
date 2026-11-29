---
issue: 2007
app: aggiemap
title: Business Parking and Vendor Parking take their lot colours from the service
testOnDev: |
  | Lot colours from the service ([#2007](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2007)) | [Business Parking](https://dev.aggiemap.tamu.edu/parking/business-parking) and [Vendor Parking](https://dev.aggiemap.tamu.edu/parking/vendor-parking) | Nothing should look different: the open lots are dark maroon and the garages pale violet, as before, and each lot still opens its notes when clicked |
---

### Business Parking and Vendor Parking take their lot colours from the service

Both maps draw each lot layer in one colour, because their services' renderers key on a field the services do not
publish. Those colours were typed into the map by hand, copied off the service's legend, and would have gone stale
without anyone noticing if Transportation changed them. Each lot layer now names the service's own class, and the map
takes that class's symbol from the service. The colours are the same as before.
([#2007](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2007))

| Map                     | Before                                                                                                                        | After                                                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Business Parking        | ![Business Parking before, lots in pasted colours](../screenshots/2007-symbol-from-service-class/business-desktop-before.png) | ![Business Parking after, lots in the service's colours](../screenshots/2007-symbol-from-service-class/business-desktop-after.png) |
| Vendor Parking          | ![Vendor Parking before, lots in pasted colours](../screenshots/2007-symbol-from-service-class/vendor-desktop-before.png)     | ![Vendor Parking after, lots in the service's colours](../screenshots/2007-symbol-from-service-class/vendor-desktop-after.png)     |
| Business Parking, phone | ![Business Parking before on a phone](../screenshots/2007-symbol-from-service-class/business-phone-before.png)                | ![Business Parking after on a phone](../screenshots/2007-symbol-from-service-class/business-phone-after.png)                       |
| Vendor Parking, phone   | ![Vendor Parking before on a phone](../screenshots/2007-symbol-from-service-class/vendor-phone-before.png)                    | ![Vendor Parking after on a phone](../screenshots/2007-symbol-from-service-class/vendor-phone-after.png)                           |
