---
issue: 555
app: aggiemap
title: 3D buildings stand on the ground instead of sinking into it
testOnDev: |
  | 3D buildings on the ground ([#555](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/555)) | [The main map](https://dev.aggiemap.tamu.edu/map) | Switch to 3D and go to Entomology Research Lab (0815), west of Wellborn Road by Agronomy Road: it stands about 6 m tall with its walls showing, where it was a flat slab at ground level that flickered as the map moved. Look at a few buildings that were already right - the Academic Building, Rudder Tower, Evans Library, Kyle Field - and they should look the same as before |
---

### 3D buildings stand on the ground instead of sinking into it

In 3D, the main map placed every building with one height correction for the whole campus. The campus's ground is not
level, so most buildings were sunk into the ground and some were buried to the roof. Entomology Research Lab showed as a
flat slab that flickered against the building outline beneath it as the map moved. Each building now stands on the ground
where it is, and the ones that already looked right look the same.
([#555](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/555))

| Before                                                                                                        | After                                                                                                         |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| ![Entomology Research Lab as a flat slab at ground level](../screenshots/555-3d-buildings/before-desktop.png) | ![Entomology Research Lab standing with its walls showing](../screenshots/555-3d-buildings/after-desktop.png) |
