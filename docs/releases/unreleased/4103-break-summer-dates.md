---
issue: 4103
title: The Break / Summer map lists this year's break and summer dates
testOnDev: |
  | The Break / Summer map’s dates ([#4103](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4103)) | [dev.aggiemap.tamu.edu/parking/break-summer](https://dev.aggiemap.tamu.edu/parking/break-summer) | The sidebar lists seven break dates from Sept. 7, 2026 to Aug. 16 – 27, 2027, and summer parking as June 1 – Aug. 15, 2027. Nothing dated 2025 |
---

### The Break / Summer map lists this year's break and summer dates

The sidebar still listed the 2025/2026 academic year - Labor Day 2025, a Fall Break that has been and gone, and a summer that ended in August. Transportation Services customer service representatives asked for the current dates more than once. It now carries Transportation's published 2026/2027 dates.
([#4103](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4103))

**There is no Fall Break in the 2026/2027 list.** Transportation did not publish one, so the row is gone rather than left wrong.

The dates are written into the map definition because no service carries them, which is what let them go a year stale without anything noticing: nothing fetches them and a stale list renders exactly as well as a current one. A test now fails when the years in the sidebar leave the academic year the map covers, so the next time they go stale a check says so rather than a visitor.

| Before | After |
| --- | --- |
| ![The sidebar listing the 2025/2026 dates on production](../screenshots/4103-break-summer-dates/before.png) | ![The sidebar listing the 2026/2027 dates](../screenshots/4103-break-summer-dates/after.png) |
