# work-lab-leila: current tasks

## Decided (your L11 questions)

- **Q-L11-1: you were right to leave it.** `DIRECTOR.md` wins over the batch: pull requests are the director's,
  for every machine. I am opening it from your branch. Nothing for you to do.
- **Q-L11-2: yes, close #2802 as a duplicate of #4220.** I am doing that with the pull request.
- **Q-L11-3: yes, keep the `.prettierignore` entries in this pull request.** Same reasoning as `__snapshots__`:
  a file compared byte for byte cannot also be reformatted. Say so in the body, which you already did.
- Thank you for filing #4225 rather than working around Mexico City's empty record. That is the right call -
  a popup reading "Buildings" over an address is the data being thin, not the map being wrong.

## Batch L12 (aggiemap: the new light campus basemap; 21 December 2026, from `work (aggiemap)`) (High)

**One issue, one branch, one pull request: [#4214](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4214).**
Megan filed it and it carries the service addresses. **Read it first** - it is the report.

From the 19 December meeting. Megan has published a new light campus basemap, and it becomes the basemap of the
parking maps and the event maps. The main campus map at `/map` **keeps Aggieland** and is not touched.

| | Address |
| --- | --- |
| Production | `https://gis.tamu.edu/arcgis/rest/services/Hosted/VTLight/VectorTileServer` |
| Development | `https://gis.dev.tamu.edu/arcgis/rest/services/Hosted/BaseMap_Light_20261217a/VectorTileServer` |

**Features keep coming from `Hosted/VTBase4/FeatureServer`** (`TAMU_CAMPUS_FEATURES_URL`). VTLight's own feature
service is private, so nothing may be read from it. Only the drawn basemap changes.

### The maintainer's decision, and it governs the shape of this

**The setting goes in each map's own definition. Not a shared default, not a constant several maps import, not a
helper that supplies the value.** His words, 21 December: *"I want the setting in each map, not as a shared
default. All maps definitions needs to be stand alone."*

This is the standing rule in CLAUDE.md under *Map definitions are data, not code*, and it overrides
"Reuse before building" inside `libs/ts/events/ngx/src/lib/definitions/`. The reason is not style: a database-backed
map builder is to be generated from these files, and a field that is not written down in a map's own file is a field
the builder cannot offer. So **every map that gets the light basemap declares it in full, in its own file, with the
same shape repeated**. Repetition here is the intended form.

The **address** still comes from `connections` - that is the environment table every definition reads, as
`galvestonBasemapUrl` does, and it is how one build serves two environments. What must not be shared is the
*declaration*: each map names it for itself.

### What to build

Branch `feat/4214-light-campus-basemap` from the latest `origin/development`.

1. **Ask both services first, and put the numbers in the pull request.** Both addresses above, `?f=json`: each must
   answer, and say which tile schema and extent it publishes. If the development one does not answer, stop and
   report - do not point development at the production address (that would need a row in
   `docs/gis-service-differences.md`, and it is not what Megan asked for).
2. **`connections.ts`**: an entry per environment for the light basemap, beside the existing campus basemap entries.
3. **Each parking map and each event map**: declare the light basemap in that map's own definition file.
   Enumerate them from the definitions folder rather than from a list I write here, and **say in the pull request
   which files you changed and which you left alone, and why**. `/map` and the satellite campus maps are left alone.
4. **A check that would fail if one map were missed.** A unit test over the definitions is the cheap one: every map
   in the parking and event set declares the light basemap, and the main map does not. Name the maps it covers.
5. **Before and after images** for one parking map and one event map, on the branch, before the pull request exists.
6. **A release-notes entry** - this is visible on many maps at once.

### Watch for

- **Do not fold the declarations together** when you notice they are identical. That is the whole point of the
  maintainer's decision above, and a consolidation here is what #4067 is unwinding.
- The basemap gallery's dated campus basemaps are gated with `TestingService` (`aggiemapGalleryBasemaps`). Check
  whether the light basemap belongs in the gallery at all before adding it there - Megan's issue asks for a default,
  not a gallery entry. If you think it should be in the gallery, say so in the report and leave it out of the
  pull request.
- `development-only-gates.spec.ts` fails when the gating lists disagree. If you add nothing to the gallery you
  should not need to touch them; if a check complains, read it rather than editing the list to match.

### The check

```
scripts/pre-pr-check.sh feat/4214-light-campus-basemap 'feat(ts-events-ngx): The parking and event maps draw the new light campus basemap' .pr-body.md ts-events-ngx,aggiemap-ngx-common,aggiemap-angular
```

Open it only at `pre-pr-check: Exit 0`, and put that line in the body. Then say **branch ready** and stop; I open
the pull request.
