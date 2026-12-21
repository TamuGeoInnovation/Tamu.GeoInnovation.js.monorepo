---
issue: 4212
title: On a phone, tapping a directions endpoint opens the search for that stop
testOnDev: |
  | Directions endpoints search properly on a phone ([#4212](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4212)) | [dev.aggiemap.tamu.edu/map/m/trip](https://dev.aggiemap.tamu.edu/map/m/trip) | On a phone, or a narrow window: tap either Search location box. The search opens for that stop, and picking a result fills it and keeps the trip. It used to throw you onto the plain map and its ordinary search |
---

### On a phone, tapping a directions endpoint opens the search for that stop

In Directions on a phone, tapping either **Search location** box threw the visitor out to the plain map and its
ordinary search, with the trip lost. Choosing an endpoint by tapping the map worked, which is what made it read as
the search being broken rather than the address it opened.

The box opened `../../../search` - three levels up, which pops past the root to `/search/<stop>`. No route matches
that, so the catch-all route redirected to the map. One level up is the map's own `search/<stop>` route, which is what
it now opens. It stays relative, so each map opens its own search rather than the main map's
([#2997](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2997)).

The address had been wrong since the 2022 restructuring and was only reachable by a visitor once the trip planner went
to production in November ([#2819](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2819)).
([#4212](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4212))

| Before                                                                                                                              | After                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| ![After tapping Search location on a phone: the plain map and its ordinary search, with the menu button and no way back to the trip](../screenshots/4212-mobile-directions-search/before-after-tap.png) | ![The same tap, fixed: the search for that stop, with a back arrow to the trip and Current Location offered as an endpoint](../screenshots/4212-mobile-directions-search/after-after-tap.png) |
