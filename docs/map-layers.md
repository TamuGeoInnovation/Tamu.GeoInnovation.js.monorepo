# How a map decides what its layers look like

**The map owner sets the cartography. We render it.**

A layer's appearance - its symbology, its name, and where it sits in the layer list - is the decision
of whoever publishes the service. Transportation chose those colours; we display them. Our job is to
be sure we are not breaking what they published, not to improve on it.

That is the whole rule, and it settles almost every question this page could otherwise be about. An
override is not a design choice we are entitled to make: it is an admission that we could not render
what the owner published, and it should be read as a defect with a workaround attached.

It exists because the default is being inverted. Until [#1497][1497] the maps drew a flattened copy of
each symbol and anything better had to be hard-coded; after [#1508][1508] the service is the source in
practice as well as in principle. An override is now the exception, and an exception nobody can find
is one that gets reinvented badly.

The other half of this is a service that changes under us. When the owner republishes a layer with
different columns, nothing overrides anything and the map simply draws nothing - the legend still
lists the layer. [`athletics-dev-views.md`](athletics-dev-views.md) records what the development
athletics views carry against production's, after the October 2026 republish left eight of the
eleven athletics maps with an empty layer ([#2209][2209]).

## Where a layer's appearance comes from

Three places, in this order. The first one that supplies a value wins.

| Order | Source | What it gives |
| --- | --- | --- |
| 1 | **The definition** - `native.renderer`, `title`, declaration order | Whatever a map chooses to set |
| 2 | **The portal item** - the symbol drawn in ArcGIS Pro | The authored CIM symbology |
| 3 | **The service definition** - `drawingInfo` on the REST layer | A flattened approximation |

Most of the time 1 is empty and 2 answers. The gap between 2 and 3 is the whole of [#1497][1497]: of
128 hosted layers surveyed on 6 October 2026, **128 publish CIM symbology on their portal item and 0
publish it on their service**. A layer loaded by its service URL without the portal lookup draws the
flattened one, which is why the Football micromobility routes drew a 15-point slab where a 1.95-point
line with arrowheads had been authored ([#1496][1496]).

---

## Symbology

**What every layer draws today** is in [`layer-symbology.md`](layer-symbology.md): where each layer's
symbology comes from and every symbol in use, with images, across all maps. Look there before choosing a
symbol, so a new one matches the ones already in use.

**Some sources publish nothing worth drawing.** A GeoJSON or CSV layer carries no symbology at all, and a
hosted service may publish only ArcGIS's default (`RedSphere.png`). Either way the layer draws a plain
default marker unless its definition sets a renderer, which is why Dining and AggiePrint keep theirs
([#1576](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1576)).
`maps.spec.ts` fails on any layer drawing the default symbol
([#1578](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1578)).

### How

Set `renderer` inside a layer source's `native` block:

```ts
{
  type: 'feature',
  id: MAIN_MAP_LAYERS.CONSTRUCTION,
  title: 'Construction Zones',
  url: `${connections.constructionUrl}/0`,
  native: {
    outFields: ['*'],
    renderer: {
      type: 'simple',
      symbol: orangeHatch
    }
  }
}
```

`declaresOwnRenderer` in `libs/maps/esri/src/lib/services/map/portal-symbology.ts` sees that and
leaves the layer alone - the portal item is not consulted at all for it.

### When it is right

**When we cannot render what the owner published.** That is the only reason. Not because their
symbology looks wrong to us, is inconsistent with another map, or would be clearer another way - those
are the owner's calls to make, and the place to raise them is with the owner.

No override in this repository turned out to be one. The closest thing to a legitimate case was the
150th anniversary marker art, inlined as base64 under a comment explaining that the hosted image
endpoint returns 400 and the markers would otherwise be blank. The endpoint does return 400. It also
does not matter: all four of those services publish the art as `imageData` inside the renderer JSON,
so Esri never asks the endpoint. The constraint was real, the conclusion drawn from it was wrong, and
the copies were never needed - checked on 6 October 2026, four years after the first was pasted in.

The lesson is narrower than "do not override": **ask the service before deciding it cannot answer.**
One request to `<layer>?f=json` would have settled it at any point.

**The aesthetic cases do not survive being looked at.** Reviewed side by side on 6 October 2026, every
service-driven version was judged better than its hard-coded replacement, and the exception list came
out empty (#1508). That included the one everybody assumed was the exception: Construction replaced
the service's per-owner colours with a single orange hatch, on the reasoning that a map *about*
construction wants one construction colour. It is a persuasive sentence. The per-owner symbols - SSC,
TS, UES, TxDOT, Building Projects - are the better map, and the argument had survived unexamined in
#1028 for weeks.

So before overriding anything: capture it both ways and look at the two pictures. Ten minutes with
`tools/visual-baselines`. If the answer is still "theirs is wrong", that is a conversation with the
map owner, not a renderer in a definition file.

### When it is not right

**Because the service's symbol looked wrong and copying it by hand was quicker.** That is how the
micromobility routes ended up with a hand-approximated 3-point line with an arrow: somebody was
matching an authored symbol by eye because the service would not hand it over. The fix was to read the
portal item, not to keep a better copy.

A renderer in a definition is a silent dependency on somebody's memory. It works until the data
changes and someone reasonably expects the map to follow, and then it fails quietly - nothing errors,
the map just shows something that stopped being true. That is [#1028][1028].

---

## Legend sizing is not symbology

`legend` on a layer source is a width and height hint, applied to the legend swatch *and* to the
on-map picture markers:

```ts
legend: { mode: 'renderer-symbol', preserveAspectRatio: true, fit: 'contain', width: 25, height: 30 }
```

It does not replace the service's symbol; it stops a non-square picture marker being stretched. Those
are fine to keep when the service's marker is not square, and they are not what [#1508][1508] is
removing.

### The athletics icons, drawn in their own shape

Ten athletics maps set `legend: { preserveAspectRatio: true }` on their accessible-parking layer, and
each says so in its own file. **Why, and when it goes** ([#2492](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2492)):

The athletics services declare a **square** size for their picture markers - 25 x 25, 23 x 23, 28 x 28, 20 x 20 -
for images that are taller than wide: 58 x 73, 60 x 73, 32 x 40. ArcGIS therefore squashed every icon by about a
fifth. Read from each service’s `drawingInfo` on 29 November 2026, on **both** GIS servers, and reported to the
GIS team. With the override each marker keeps its declared height and takes its width from its own image
(`preserveAspectRatio` with no size, in `EsriMapService`), so nothing is hard-coded and an icon does not grow.

**It goes when the services declare the right size**: the width each marker already has is then the one this would
give, and `picture-marker-ratio.spec.ts` passes without it.

**Baseball, Indoor Track and Men’s Basketball do not need it.** Their icons are drawn from their portal items,
whose CIM markers already keep each image’s ratio.

This lived in a comment above a shared `ATHLETICS_ICONS_IN_THEIR_SHAPE` constant until
[#4073](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4073) gave each map its own copy of the value. The record is here so that ten maps carrying
the setting do not outlive the reason for it.

## A marker too small to see

`minimumMarkerSize` on a layer source draws every point marker the layer's renderer has at least that many points
across, and changes nothing else: the colour, the outline, the shape and the classes stay the portal item's or the
service's, read when the layer loads. It is an override, so it carries the comment [below](#if-you-do-override-something),
and it is right only when the published marker cannot be seen. A marker already at the minimum or larger is left exactly as
published, so a service that is fixed is drawn as published again before anyone removes the setting.

**No layer sets it today, and the one that did is why it is kept.** Points of Interest's service publishes a circle 4
points across beside 14-point accessible-entrance markers, and its portal item published a `CIMVectorMarker` of 4 to
match, so the main map drew it at 8, chosen from five sizes captured side by side
([#2081](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2081)). The GIS team were asked for
a marker that can be seen ([#3995](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3995)),
and some time before 21 December 2026 they published one: the item now holds the university's maroon pin, 554 by 700,
drawn at 15 by 18.94 points. The setting came out
([#4221](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4221)), where it had been doing
nothing in any case - a minimum size is only applied to a simple marker or a CIM symbol, never to a picture marker.

**The service's own circle is unchanged**, and the map draws the item's symbol, so nothing here depends on the service
being fixed. `poi-icon.spec.ts` fails if the item stops publishing a picture marker, which is the way back to a layer
nobody can see.

---

## The athletics maps read a marker feed, not production’s columns

Each athletics map declares its own layer sources. They were built by a shared `athleticsDevelopmentSource`
helper until [#4073](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4073); this is what that helper knew, and it is worth knowing before editing
one of those maps or its popups ([#2209](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2209)).

**The development views are the schema going forward.** The GIS team confirmed on 26 October 2026 that
production’s services will be republished to match them. They differ from production’s in two ways every
athletics definition has to account for.

**Each view already holds one sport.** `SoccerParking_view` carries only `event = 'Soccer'`, and so on. So
production’s per-sport filters - `baseball IN ('AnyValid','SeasonPass')`, `trackxc = 'EventParking'`,
`wbasketball IS NOT NULL`, `event = '<Sport>'` - have nothing left to select and no column to read. They were
dropped rather than translated. Where production splits one service layer into two map layers, `type` carries
that distinction instead.

**The attributes are a marker feed**: `name`, `description`, `type`, and `event` on the layers that carry it.
Production’s `lotname` and `<sport>n` **do not exist here**. A popup that reads them comes up empty while the
layer still draws - which is why feature-count checks passed maps whose popups were blank:
`map-layers.spec.ts` counts features and cannot see an empty popup. Women’s Basketball was written this way by
hand in [#2176](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2176) and was for a time the only athletics map whose development popups worked.

Game-day refresh is the event’s own `gameDayRefresh` switch ([#2581](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2581)), not a layer setting.

---

## Titles

### How

`title` on the layer source is what the layer list and the legend show:

```ts
{ type: 'feature', id: ..., title: 'Bike Dismount Zones', url: ... }
```

Without one, a feature layer is named by its own name in the service (`sourceJSON.name`), which the
map service sets once the layer loads. Left to itself, ArcGIS names an untitled layer `<service name> -
<layer name>`, which on our hosted `*_view` services read "Aggie Family Parade view - Parade Route"
([#1802][1802]).

### When it is right

Same answer as symbology: **when the service cannot supply one.** The layer's name is the owner's
too. A service name that reads badly in a list is a request to the owner to rename it, not a string to
correct here.

A layer renamed upstream and not here shows a stale name with nothing to mark it stale, and the two
drift apart in silence. The Men's Basketball layers were renamed in the service and the map went on
calling them by their old names until somebody noticed the map was wrong ([#1431][1431]). Overriding
the name is what made that possible.

### How it is checked

**Every title is declared in [`test/smoke/aggiemap/layer-title-overrides.json`][2731], with its reason**: the map
(`main` for the layers every map loads), the layer id, the title and why. A unit test
(`layer-title-overrides.spec.ts`) fails a `title` set in a definition with no matching entry, and an entry left behind
after its title is gone. Groups, graphics and GeoJSON layers have no service to name them and are not listed.

**The smoke suite then checks each map as it is served** (`maps.spec.ts`): every loaded layer shows either its
service's name or its declared title. Each layer's verdict is in the test's annotations, including declared titles
that are the service's name anyway and could come off.

**A layer that did not load is never judged by its name.** Untitled and unloaded, it shows a name ArcGIS makes from
the service's address, such as "Muster view", which reads like a naming fault and is a load failure. A correct change
was reverted on that misreading on 8 November 2026 ([#2728][2728]).

The entries made when the list was created are marked `unreviewed (#1523)`: they had no reason recorded as data.
Replace that with the reason when one is reviewed, or delete the entry and the title together.

---

## Layer list order

### How

**The Layers list and the legend both follow the map's draw order, top first**, so they always agree ([#1433][1433]).
Order a map's layers by its drawing order (below), and both panels follow. There is nothing else to set.

The list was alphabetical until 28 November 2026, and the legend followed the map, so on 27 of 62 maps the two panels put
the same layers in different orders one above the other: Men's Basketball listed Closures, Icons, Parking above a legend
reading Icons, Closures, Parking. A map could ask for its declaration order instead (`referenceLayerListOrder:
'source'`), and the three that did (Fish Camp, Tailgating, Football) asked only so their list would agree with their
legend ([#996][996]). That setting is gone.

### When a layer should be listed somewhere else

Not by moving it in the list: the list says what the map draws, and a layer listed out of its drawing order is listed
out of its legend's order too. If a layer belongs higher in the list, it belongs higher on the map; change the drawing
order and say why beside the enum.

---

## Drawing order

### How

On an event or parking map, **the order of the `references` enum is the drawing order, top first.**
`EventService` adds a map's layers in the reverse of that order, each above the ones before it. The
order of the sources array does not decide it, and the Layers list and the legend follow it (above).

Do not use `layerIndex` to order a map's own layers against each other. It is a position in the map's
whole layer list, counted when the layer is added, and that list holds whatever else has loaded by then:
on Indoor Track Parking it held about a dozen, so indices of 20 to 25 were each simply added on top, in
load order, and Team Bus Parking ended up under the building it was meant to cover ([#2059][2059]). No
event definition sets one any more ([#2061][2061]).

**An `essential` layer is outside this order.** It is made when the map starts and added as soon as it
loads, so where it lands depends on timing. Leave a layer that must sit above or below another one of the
map's own layers non-essential, and let the enum place it. On the Fort Worth Law School and Houston Space
Institute maps the construction drew under the campus tiles until it was ([#2532][2532]); on the dining kiosk the
buildings, a near-invisible click layer, landed above the dining locations and took their clicks
([#2552][2552]).

### When it is right

**When one layer would hide another.** An area drawn over its own building's footprint, as Indoor Track's
team bus parking is, has to be above it or it cannot be seen at all. Say so beside the enum.

---

## If you do override something

You are recording a defect, so write it down as one. In the definition, next to the override:

- what the service or portal item could not supply, or what the map means differently;
- what would let the override be removed - a republished service, a fixed image endpoint;
- the issue, if there is one.

The 150th marker's comment is the model: it says the image endpoint returns 400, that the copy goes
stale whenever the source symbol changes, and the date it was last synced by hand. Someone reading it
later knows exactly what to check.

An override with no comment is indistinguishable from an oversight, and the next person has to
rediscover the reason - or, more likely, leave it alone because they cannot tell whether it matters.

[996]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/996
[1028]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1028
[1431]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1431
[1433]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1433
[1496]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1496
[1497]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1497
[1508]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1508
[1802]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1802
[2059]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2059
[2209]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2209
[2728]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2728
[2731]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2731
[2061]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2061
[2532]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2532
[2552]: https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2552
