# work-lab-leila: current tasks

## Batch L11 (aggiemap: three new satellite campus maps; 21 December 2026, from `work (aggiemap)`) (High)

**One issue, one branch, one pull request: [#4220](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4220).**
All three campuses go in together - the maintainer chose one pull request for the set, because they are one
request and identical in shape.

From the 19 December meeting. Eric published three new campus maps. Every service was checked from here on
21 December and all six are `access: public` on `gis.tamu.edu`.

| Campus | Vector tile service | Buildings layer |
| --- | --- | --- |
| HSC Houston (Texas Medical Center) | `https://gis.tamu.edu/arcgis/rest/services/Hosted/HSCH/VectorTileServer` | `.../Hosted/HSCH/FeatureServer/2` - **`Structure`** |
| Soltis Center, Costa Rica | `https://gis.tamu.edu/arcgis/rest/services/Hosted/CORI/VectorTileServer` | `.../Hosted/CORI/FeatureServer/0` - `Buildings` |
| Global Engagement, Mexico City | `https://gis.tamu.edu/arcgis/rest/services/Hosted/MXC/VectorTileServer` | `.../Hosted/MXC/FeatureServer/0` - `Buildings` |

**Read #4220 before starting. It is the report and carries the detail this summary leaves out.**

### What to build

Branch `feat/4220-three-campus-maps` from the latest `origin/development`.

Follow the existing ten campuses, `libs/ts/events/ngx/src/lib/definitions/campus/galveston.definitions.ts`
being the clearest template: a vector-tile basemap layer plus a near-invisible queryable `FeatureLayer`
overlay, because vector-tile layers are not queryable through `view.hitTest()` and without the overlay a
click opens no popup (#1283).

Per campus:

1. `<campus>BasemapUrl` and `<campus>FeatureServerUrl` in `libs/aggiemap/ngx/common/src/lib/connections.ts`,
   hard-coded to `gis.tamu.edu` exactly as `galvestonBasemapUrl` and `mcallenBasemapUrl` are. **No
   `READ_FROM_PRODUCTION_ON_DEVELOPMENT` entry**: campus basemaps are not environment-switched, so there is
   no development counterpart to pin and no register row to add.
2. `libs/ts/events/ngx/src/lib/definitions/campus/<campus>.definitions.ts`, **standalone**.
3. Registration in `libs/ts/events/ngx/src/lib/definitions/all.definitions.ts`.
4. A thumbnail under `apps/aggiemap-angular/src/assets/images/campus/`, captured from the map itself.
5. `mapCenter` and `zoom` derived from each campus's own building-layer extent, as Galveston's comment records.

### Three things that will bite

- **HSC Houston's buildings are layer 2, named `Structure`.** Its FeatureServer is
  `0=Fence, 1=Tree, 2=Structure, 3=Walls, 4=ParkingLots, 5=Sidewalk, 6=Parcels`. Costa Rica and Mexico City
  each have a single `0=Buildings`. So the three are **not** copies of one another, and HSC Houston's
  `buildingPopup` field list must be read from its own layer, not assumed. Ask the service for its fields
  before writing the popup, and check how many records actually carry each field you name - a field that is
  published but empty is a data fault for the GIS team, not something to work around (CLAUDE.md).
- **Do not consolidate the three definitions.** Map definitions are data; each declares every field for
  itself and shares no code with any other map. Repetition between them is the intended form. No factory, no
  shared base, no helper that supplies values. The maintainer restated this on 30 November and again on
  21 December: *"All maps definitions needs to be stand alone."*
- **The specs that gate this**: `campus-thumbnails.spec.ts`, `campus-overlay.spec.ts`,
  `campus-construction.spec.ts`, and the per-campus snapshots under
  `libs/ts/events/ngx/src/lib/definitions/campus/__snapshots__/satellite-campuses/`. Expect to add a snapshot
  per campus.

### Checking and opening

- `scripts/check-in-volume.sh feat/4220-three-campus-maps ts-events-ngx,aggiemap-ngx-common,aggiemap-angular`
  (a bug-fix-shaped list, not `affected`).
- Then `scripts/pre-pr-check.sh feat/4220-three-campus-maps '<title>' .pr-body.md ts-events-ngx,aggiemap-ngx-common,aggiemap-angular --closes 4220`
  and open **only** when it exits 0. Its last line goes in the body.
- **This is a visible change**, so capture each map before opening: the map drawn at its campus, and a
  building popup open on each. Write them to `docs/screenshots/4220-three-campus-maps/` as you take them, and
  commit them to the branch **before** the pull request exists, so CI runs once.
- A release-notes entry under `docs/releases/unreleased/4220-three-campus-maps.md`, with its
  *What to test on dev* row.
- Merge the latest `origin/development` in before opening.
- Title: `feat(ts-events-ngx): Three new satellite campus maps - HSC Houston, Costa Rica and Mexico City`.
- Open it **ready, not a draft**.
- Delete `.pr-body.md` and remove the worktree once the pull request is open.

### Then

Report in `work-lab-leila/reports/2026-12-21-1.md` and say "work report ready: <file>". Do only this batch.
Anything else you find becomes a GitHub issue and a line in the report - not work you pick up.
