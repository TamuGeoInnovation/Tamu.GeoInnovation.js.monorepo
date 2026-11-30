---
issue: 4022
app: gisday
title: Department and major are two columns in the admin dashboards and the competition list
testOnDev: |
  | Department and major columns ([#4022](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4022)) | Not on dev: GIS Day has no dev site yet ([#1525](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1525)). On production after release, signed in as an administrator: Admin, Dashboards, Accounts (or RSVPs, Check-ins), open a row; then Export as CSV; then Admin, Research Competitions | The people table and its CSV have a **Major** and a **Department** column for everyone, students included, in place of one "Field of study" / "Department" column; at 1280 px the table fits beside the admin menu without a sideways scrollbar. The competition list has a Major and a Department column in place of "Department / major" |
---

### Department and major are two columns in the admin dashboards and the competition list

The admin dashboards' people tables (accounts, RSVPs, check-ins and the trail challenge), their CSV exports and the
research competition list showed one column. It held a student's field of study, or anyone else's department, so a
student's department and anyone else's major were never shown, and the two could not be tracked separately. Each is now
its own column for everyone: **Major** from the profile's field of study, **Department** from its department. The people
table's columns are a little narrower so the seven still fit beside the admin menu at 1280 px.
([#4022](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4022))

|                                 | Before                                                                                                          | After                                                                                                          |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| An opened row's people          | ![One column, Field of study or Department](../screenshots/4022-department-major/before-people-table.png)       | ![A Major and a Department column](../screenshots/4022-department-major/after-people-table.png)                |
| The research competition list   | ![One Department / major column](../screenshots/4022-department-major/before-competition-list.png)               | ![A Major and a Department column](../screenshots/4022-department-major/after-competition-list.png)            |
