---
issue: 4010
app: gisday
title: A class's attendance export counts that season's sessions only
testOnDev: |
  | Class attendance export ([#4010](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4010)) | Not on dev: GIS Day has no dev site yet ([#1525](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1525)). On production after release, signed in as an administrator: Admin, Classes, a 2026 class, Export attendance | A student who also came in 2025 shows only their 2026 sessions in `events_attended`, and the numbers match the 2026 files from `class-attendance.ps1` |
---

### A class's attendance export counts that season's sessions only

**Admin > Classes > Export attendance** counted every check-in a student had ever made. A student who came to GIS Day in
an earlier year carried those sessions into this year's file, and a session checked in to twice counted twice. The export
now counts each session of the class's own season once, the same count the bulk instructor files use. There is no image:
the change is in the numbers inside the downloaded file, not on the page.
([#4010](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4010))
