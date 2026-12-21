import { aggiemapBasemap, aggiemapLightBasemap } from '@tamu-gisc/maps/feature/basemap';
import { TAMU_CAMPUS_VECTOR_BASEMAP_URL } from '@tamu-gisc/common/datasets/geographic';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import { EventDefinitions } from './all.definitions';

/**
 * The parking and event maps open on the light campus basemap, and each says so in its own definition (#4214).
 *
 * The maintainer's decision, 21 December 2026: the setting is in each map, not a shared default. So nothing supplies it
 * to a map that leaves it out, and a map added without it, or one whose line is lost in a merge, would quietly open on
 * the visitor's last basemap instead. This is what notices.
 *
 * Every map is named, so a failure says which one.
 */
describe('the light campus basemap', () => {
  const kind = (definition: (typeof EventDefinitions)[number]) => definition.discover?.type;

  // Read against campus on the raster basemap by their own decision (`TailgatingConfiguration`), and left as they are.
  const keepTheirOwn: Record<string, string> = { tailgating: 'campus-raster', 'football-tailgating': 'campus-raster' };

  const parkingAndEvents = EventDefinitions.filter(
    (definition) =>
      (kind(definition) === 'parking' || kind(definition) === 'event') && !(definition.configuration.id in keepTheirOwn)
  );

  it('covers every parking and event map but the two tailgating ones', () => {
    // A floor rather than an exact count, so adding a map does not mean editing this; the per-map tests are the check.
    expect(parkingAndEvents.length).toBeGreaterThan(60);
  });

  it.each(parkingAndEvents.map((definition) => [definition.configuration.id, definition]))(
    '%s declares it',
    (_id, definition) => {
      expect(definition.configuration.basemap).toBe('campus-light');
    }
  );

  it.each(Object.entries(keepTheirOwn))('%s keeps %s', (id, basemap) => {
    expect(EventDefinitions.find((definition) => definition.configuration.id === id)?.configuration.basemap).toBe(basemap);
  });

  // A satellite campus draws its own tiles, and College Station's draw nothing there; a kiosk and the construction map
  // are neither parking nor event maps and were not asked for.
  it.each(
    EventDefinitions.filter((definition) => !parkingAndEvents.includes(definition)).map((definition) => [
      definition.configuration.id,
      kind(definition)
    ])
  )('%s (%s) does not declare it', (id) => {
    expect(EventDefinitions.find((definition) => definition.configuration.id === id)?.configuration.basemap).not.toBe(
      'campus-light'
    );
  });

  it("draws the light tiles with Aggieland's construction hatch, from this environment's own service", () => {
    const [tiles, construction] = aggiemapLightBasemap(Connections.campusLightBasemapUrl).baseLayers as Array<
      Record<string, unknown>
    >;
    const [aggielandTiles, aggielandConstruction] = aggiemapBasemap().baseLayers as Array<Record<string, unknown>>;

    expect(tiles).toEqual({
      ...aggielandTiles,
      url: 'https://gis.tamu.edu/arcgis/rest/services/Hosted/VTLight/VectorTileServer'
    });
    expect(construction).toEqual(aggielandConstruction);
  });

  // The main map at /map keeps Aggieland, and so does every map that asks for `campus`.
  it('leaves the campus basemap itself on Aggieland, VTBase4', () => {
    expect((aggiemapBasemap().baseLayers[0] as { url: string }).url).toBe(TAMU_CAMPUS_VECTOR_BASEMAP_URL);
    expect(TAMU_CAMPUS_VECTOR_BASEMAP_URL).toContain('/Hosted/VTBase4/');
  });
});
