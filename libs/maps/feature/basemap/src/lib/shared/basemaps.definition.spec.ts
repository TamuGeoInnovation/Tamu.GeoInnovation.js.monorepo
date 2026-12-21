import * as fs from 'fs';
import * as path from 'path';

import { TAMU_CAMPUS_STRUCTURES_URL, TAMU_CAMPUS_VECTOR_BASEMAP_URL } from '@tamu-gisc/common/datasets/geographic';
import { CONSTRUCTION_HATCH_RENDERER } from '@tamu-gisc/maps/esri';

import * as definitions from './basemaps.definition';

/**
 * The campus basemap every map opens on, and what each environment offers (#1229, #2515).
 *
 * The vector tile basemap stayed off production until the maintainer made it production's default (#2515). Production
 * keeps the raster basemap in its gallery as a way back.
 *
 * - **The resolver.** `aggiemapBasemap()` gives every environment the vector tiles.
 * - **Nothing goes around it.** Outside the definition file, no code may name the vector tile service
 *   or either fixed campus basemap, so the next version can be gated by environment in one place, as this
 *   one was (#1227 put it on every environment by a direct import, and the main map, the gallery and both
 *   event maps showed it).
 */

const REPO_ROOT = path.join(__dirname, '..', '..', '..', '..', '..', '..', '..');
const DEFINITION = path.join('libs', 'maps', 'feature', 'basemap', 'src', 'lib', 'shared', 'basemaps.definition.ts');
// The vector tile cache development opens on. It moves when a newer one is published (#2436 moved it
// from VTBase to VTBase3); the point of the test below is that production does not draw a vector
// basemap and development does, not which cache it is.
const VECTOR_SERVICE = 'Hosted/VTBase4/VectorTileServer';

let scanned: Array<{ file: string; text: string }> | undefined;

/**
 * Every TypeScript source file in libs/ and apps/, specs excluded, relative to the repository root, with its text.
 *
 * Walked and read once per spec file (#3265). Each of the two tests that scan the sources used to walk the whole tree
 * and read its 1,400 or so files again, and a busy machine took the first of them past its 5 s limit.
 */
function sources(): Array<{ file: string; text: string }> {
  scanned ??= ['libs', 'apps'].flatMap((root) =>
    (fs.readdirSync(path.join(REPO_ROOT, root), { recursive: true }) as string[])
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'))
      .map((file) => path.join(root, file))
      .map((file) => ({ file, text: fs.readFileSync(path.join(REPO_ROOT, file), 'utf8') }))
  );

  return scanned;
}

/** Only what this test reads of a basemap definition. */
interface Basemap {
  baseLayers: Array<{ url?: string }>;
}

const urlsOf = (basemap: Basemap) => basemap.baseLayers.map((layer) => layer.url ?? '');

describe('campus basemap', () => {
  // The source scan below reads every file under libs/ and apps/, once (#3265). It is done here, with its own time, so
  // the tests that use it time their assertions rather than the disk: on a busy machine, or through a mounted folder,
  // the walk alone has taken from 6 s to over a minute.
  beforeAll(() => {
    sources();
  }, 180_000);
  it('resolves to the vector tiles on production and on dev (#2515)', () => {
    const resolve = (definitions as unknown as Record<string, unknown>)['aggiemapBasemap'] as
      ((isTesting: boolean) => Basemap) | undefined;

    expect(resolve).toBeInstanceOf(Function);
    // The expect above fails the test; this tells TypeScript what it established.
    if (!resolve) return;

    expect(urlsOf(resolve(false)).some((url) => url.includes(VECTOR_SERVICE))).toBe(true);
    expect(urlsOf(resolve(true)).some((url) => url.includes(VECTOR_SERVICE))).toBe(true);
  });

  it('offers production the vector basemap alone, and development every published version (#1582, #2515)', () => {
    const gallery = (definitions as unknown as Record<string, unknown>)['aggiemapGalleryBasemaps'] as
      ((isTesting: boolean) => Array<Basemap & { id: string; title: string }>) | undefined;
    const resolve = (definitions as unknown as Record<string, (isTesting: boolean) => Basemap>)['aggiemapBasemap'];

    expect(gallery).toBeInstanceOf(Function);
    if (!gallery) return;

    // Production: the vector basemap, which the map opens on, and nothing else. The raster one it showed until #2515
    // was offered as a way back until the maintainer abandoned its service on 9 November 2026: nothing on production is
    // to read it. Nothing dated or development-only either.
    const production = gallery(false);

    expect(production[0]).toEqual(resolve(false));
    expect(production.map((basemap) => basemap.title)).toEqual(['Aggieland']);
    expect(urlsOf(production[0]).some((url) => url.includes(VECTOR_SERVICE))).toBe(true);
    expect(production.flatMap(urlsOf)).not.toContain(urlsOf(definitions.AggiemapRasterBasemap as unknown as Basemap)[0]);

    const dev = gallery(true);

    // The map opens on the first entry, so it must be the one the view was built with.
    expect(dev[0]).toEqual(resolve(true));
    expect(dev.map((basemap) => basemap.title)).toEqual([
      'Aggieland',
      'Aggieland raster, October 2026',
      'Aggieland raster, June 2026',
      'Aggieland raster, May 2026'
    ]);

    // The gallery marks the active basemap, and restores a saved one, by id.
    expect(new Set(dev.map((basemap) => basemap.id)).size).toBe(dev.length);

    // The current raster basemap stays on development, for comparing versions. It is found by title rather than by
    // position, so adding a version above it cannot quietly point this at something else (#2436 added the October
    // vector cache at index 1).
    const currentRaster = dev.find((basemap) => basemap.title === 'Aggieland raster, October 2026');

    expect(currentRaster).toBeDefined();
    expect(urlsOf(currentRaster as Basemap)).toEqual(urlsOf(definitions.AggiemapRasterBasemap as unknown as Basemap));

    // The campus vector basemap is the November 2026 cache on both environments (#3225, #3299), and no dated vector
    // entry is offered beside it: nothing here points at VTBase3 any more.
    expect(urlsOf(dev[0]).some((url) => url.includes('Hosted/VTBase4/VectorTileServer'))).toBe(true);
    expect(dev.flatMap(urlsOf).some((url) => url.includes('VTBase3'))).toBe(false);
    expect(production.flatMap(urlsOf).some((url) => url.includes('Hosted/VTBase4/'))).toBe(true);
  });

  it('opens every environment on the November 2026 cache, and keeps the construction hatch with it (#3225)', () => {
    // The maintainer's decision, 23 November 2026: the November cache is the selected default on development and on
    // production, going out with the next production release. So it is `aggiemapBasemap()` on both, and it carries
    // `aggie_basemap` - the id every saved campus choice is matched against (`basemapForSavedId`).
    const exported = definitions as unknown as Record<string, unknown>;
    const resolve = exported['aggiemapBasemap'] as (isTesting: boolean) => Basemap & { id: string; title: string };

    for (const isTesting of [false, true]) {
      const open = resolve(isTesting);

      expect(urlsOf(open).some((url) => url.includes('Hosted/VTBase4/VectorTileServer'))).toBe(true);
      expect(open.id).toBe('aggie_basemap');
      expect(open.title).toBe('Aggieland');
    }

    // The hatch is the point of this test. VTBase4 publishes ONE construction style layer, a black line, where
    // VTBase3 published a fill with the rasterized pink pattern and an outline. Taking VTBase4 as published would
    // therefore drop the orange grid the maintainer settled on 27 October (#2532, #2459) from every map on both
    // environments - a visible production change riding inside a basemap swap, which is how #2536 happened.
    const open = resolve(false);
    const tiles = open.baseLayers.find((layer) => (layer.url ?? '').includes('VTBase4')) as Record<string, unknown>;
    const construction = open.baseLayers.find((layer) => layer['type'] === 'FeatureLayer') as Record<string, unknown>;

    expect(tiles['hiddenStyleLayers']).toEqual(['Campus Structures/Currently Under Construction']);
    expect(construction).toBeDefined();
    expect(construction['renderer']).toBe(CONSTRUCTION_HATCH_RENDERER);
    expect(construction['definitionExpression']).toBe("type = 'CONSTRUCTION'");
  });

  it('points nothing at VTBase3, on either environment (#3299)', () => {
    // The maintainer's decision, 23 November 2026: moving off VTBase3 is part of adding the November cache, not a
    // follow-up. The two feature services disagree about what is under construction - VTBase3 still has the
    // Easterwood ARFF Station, and lacks the Golf Performance Center and Last Energy PWR5 - so drawing VTBase4's
    // tiles while reading VTBase3's features would hatch one finished building and leave two unhatched, with their
    // own outline hidden. The tiles and their data are one source (#2722).
    const exported = definitions as unknown as Record<string, unknown>;
    const gallery = exported['aggiemapGalleryBasemaps'] as (isTesting: boolean) => Array<Basemap>;

    for (const isTesting of [false, true]) {
      expect(
        gallery(isTesting)
          .flatMap(urlsOf)
          .filter((url) => url.includes('VTBase3'))
      ).toEqual([]);
    }

    expect(TAMU_CAMPUS_VECTOR_BASEMAP_URL).toContain('Hosted/VTBase4/VectorTileServer');
    expect(TAMU_CAMPUS_STRUCTURES_URL).toContain('Hosted/VTBase4/FeatureServer/0');
  });

  it('turns every id the gallery can save back into a basemap (#1726)', () => {
    const exported = definitions as unknown as Record<string, unknown>;
    const forSavedId = exported['basemapForSavedId'] as (id: string, isTesting: boolean) => Basemap | string;
    const gallery = exported['aggiemapGalleryBasemaps'] as (isTesting: boolean) => Array<Basemap & { id: string }>;
    const resolve = exported['aggiemapBasemap'] as (isTesting: boolean) => Basemap;

    // Each campus basemap development offers comes back as itself, never as a bare id: ArcGIS knows
    // none of these names, and a map handed one draws no basemap at all.
    for (const basemap of gallery(true)) {
      expect(forSavedId(basemap.id, true)).toEqual(basemap);
    }

    // A dated basemap saved on development and opened on production, which does not offer it.
    for (const basemap of gallery(true)) {
      expect(forSavedId(basemap.id, false)).toEqual(resolve(false));
    }

    // A campus id nobody offers any more.
    expect(forSavedId('aggie_basemap_raster_2024_01', true)).toEqual(resolve(true));

    // ArcGIS's own basemaps are named, not defined here.
    expect(forSavedId('topo-vector', true)).toBe('topo-vector');
    expect(forSavedId('streets-vector', false)).toBe('streets-vector');
  });

  it("gives a map that opens on the raster campus basemap the gallery's own October 2026 entry", () => {
    const exported = definitions as unknown as Record<string, unknown>;
    const raster = exported['aggiemapRasterBasemap'] as (isTesting: boolean) => Basemap & { id: string; title: string };
    const gallery = exported['aggiemapGalleryBasemaps'] as (isTesting: boolean) => Array<Basemap & { id: string }>;

    // On development it is the gallery's dated entry, so the panel marks it as the one showing.
    expect(raster(true).title).toBe('Aggieland raster, October 2026');
    expect(gallery(true)).toContainEqual(raster(true));

    // On production it is not offered, so the panel marks nothing while it shows. It is still the raster basemap.
    expect(gallery(false)).not.toContainEqual(raster(false));
    expect(urlsOf(raster(false))).toEqual(urlsOf(exported['AggiemapRasterBasemap'] as Basemap));
  });

  it('turns a raster choice saved on production before it left the gallery into the vector basemap', () => {
    const exported = definitions as unknown as Record<string, unknown>;
    const forSavedId = exported['basemapForSavedId'] as (id: string, isTesting: boolean) => Basemap | string;
    const raster = exported['aggiemapRasterBasemap'] as (isTesting: boolean) => Basemap & { id: string };
    const resolve = exported['aggiemapBasemap'] as (isTesting: boolean) => Basemap;

    // A visitor who chose Aggieland raster on production has `aggie_basemap_raster` saved. It must open the map on the
    // campus basemap production offers, not on the abandoned service, and not on a bare id ArcGIS cannot draw.
    expect(forSavedId(raster(false).id, false)).toEqual(resolve(false));
  });
  it('turns a saved Aerial Imagery choice back into the Nearmap basemap, on every environment (#1692)', () => {
    const exported = definitions as unknown as Record<string, unknown>;
    const forSavedId = exported['basemapForSavedId'] as (id: string, isTesting: boolean) => Basemap | string;
    const nearmap = exported['NearmapCSBasemap'] as Basemap & { id: string };

    // Handed over as its id, which ArcGIS does not know, it left an event map with no basemap and no
    // zoom levels: the map's layers a speck on a white page.
    expect(forSavedId(nearmap.id, true)).toEqual(nearmap);
    expect(forSavedId(nearmap.id, false)).toEqual(nearmap);
  });

  it('draws every basemap it defines from a picture shipped with the application (#1730)', () => {
    // A thumbnail named on a GIS service or a portal is fetched again on every map load, and the
    // panel fills in one row at a time. Each must be a file under libs/assets, which every build ships.
    const defined = Object.values(definitions as unknown as Record<string, unknown>).filter(
      (value): value is { thumbnailUrl: string } => typeof (value as { thumbnailUrl?: unknown })?.thumbnailUrl === 'string'
    );

    expect(defined.length).toBeGreaterThan(3);

    for (const basemap of defined) {
      expect(basemap.thumbnailUrl).toMatch(/^\/assets\/images\/basemap_thumbnails\/[a-z_]+\.png$/);
      expect(fs.existsSync(path.join(REPO_ROOT, 'libs', basemap.thumbnailUrl))).toBe(true);
    }
  });

  it('is used only by views that let the basemap decide the spatial reference', () => {
    // The vector tile cache is EPSG:32139 and Esri does not reproject vector tiles, so a view that
    // pins its own spatial reference loads the basemap correctly and draws nothing. #1227 removed the
    // pin from the main map; #1233 routed two more maps through the resolver and left theirs in, and
    // every event map and Ring Day went blank on dev (#1240).
    //
    // The suite cannot catch this - a map with no basemap still resolves all its layers - so the
    // invariant is asserted here instead: if you call the resolver, you do not pin the view.
    const offenders = sources()
      // The definition file is where the resolver lives, and the raster basemap declares its own
      // Web Mercator reference there, correctly.
      .filter(({ file }) => path.normalize(file) !== DEFINITION)
      // Either way in: the resolver itself, or a saved choice turned back into a basemap (#1726).
      .filter(({ text }) => /aggiemapBasemap\(|basemapForSavedId\(/.test(text))
      .filter(({ text }) => /spatialReference:\s*\{[^}]*wkid:\s*\d+/.test(text))
      .map(({ file }) => file);

    expect(offenders).toEqual([]);
  });

  it('is never named outside its definition, so every map resolves it by environment', () => {
    // Two exceptions, each named. `campus-basemap.ts` declares the service's address once, as the campus services are
    // declared there. And the GIS Day competition maps (`libs/maps/mapbox`) draw with MapLibre, which cannot take an
    // ArcGIS basemap definition, so they take the address itself. Anywhere else, the constant names the service as
    // surely as its address does.
    const DECLARED = path.normalize('libs/common/datasets/geographic/src/lib/campus/campus-basemap.ts');
    const MAPLIBRE = path.normalize('libs/maps/mapbox/');

    const offenders = sources()
      .filter(({ file }) => path.normalize(file) !== DEFINITION && path.normalize(file) !== DECLARED)
      .filter(
        ({ file, text }) =>
          (!path.normalize(file).startsWith(MAPLIBRE) &&
            (text.includes(VECTOR_SERVICE) || /\bTAMU_CAMPUS_VECTOR_BASEMAP_URL\b/.test(text))) ||
          /\b(AggiemapBasemap|AggiemapVectorBasemap|AggiemapRasterBasemap\w*)\b/.test(text)
      )
      .map(({ file }) => file);

    expect(offenders).toEqual([]);
  });
});

/**
 * The buildings under construction on the vector basemap (#2459). The tiles fill them with a sprite pattern that
 * was rasterized onto an opaque tile, so each draws as a solid pink block. The fill is hidden and the buildings are
 * drawn from the campus buildings service with an orange grid hatch and our own black outline over it. Replacing the
 * pattern in the sprite sheet instead blanked the map on about one load in four, and is gone.
 */
describe('the vector basemap draws its buildings under construction itself (#2459)', () => {
  const layers = (
    definitions.AggiemapVectorBasemap as unknown as {
      baseLayers: Array<Record<string, unknown>>;
    }
  ).baseLayers;
  const tiles = layers.find((layer) => layer['type'] === 'VectorTileLayer');
  const construction = layers.find((layer) => layer['type'] === 'FeatureLayer');

  it("hides the tiles' construction outline, which a layer above the tiles cannot keep whole", () => {
    // VTBase3 published two style layers here: a fill whose `fill-pattern` was the rasterized pink, and a black
    // outline. Both were hidden - the fill because it drew as a solid block, the outline because it had to move with
    // it. VTBase4 publishes ONE, the line: the GIS team fixed the fill at source (#3225). The line is still hidden,
    // because our renderer draws its own outline and anything added to a vector tile basemap draws above all of it,
    // so the style's outline would sit under the grid and read as a dashed line.
    expect(tiles?.['hiddenStyleLayers']).toEqual(['Campus Structures/Currently Under Construction']);
  });

  it('draws its own black outline on top of the hatch', () => {
    const symbolLayers = (
      construction?.['renderer'] as { symbol: { data: { symbol: { symbolLayers: Array<Record<string, unknown>> } } } }
    ).symbol.data.symbol.symbolLayers;

    // CIM draws the first symbol layer on top.
    expect(symbolLayers[0]).toMatchObject({ type: 'CIMSolidStroke', color: [0, 0, 0, 255] });
    expect(symbolLayers.slice(1).map((layer) => layer['type'])).toEqual(['CIMHatchFill', 'CIMHatchFill']);
  });

  // The tiles' own feature service since #2722, where the field names are lower case.
  it('draws the buildings under construction from the buildings service, with a CIM hatch', () => {
    expect(construction?.['url']).toMatch(/\/Hosted\/VTBase4\/FeatureServer\/0$/);
    expect(construction?.['definitionExpression']).toBe("type = 'CONSTRUCTION'");
    expect(JSON.stringify(construction?.['renderer'])).toContain('CIMHatchFill');
  });

  it('draws it with the hatch every campus shares (#2532)', () => {
    expect(construction?.['renderer']).toBe(CONSTRUCTION_HATCH_RENDERER);
  });

  it('patches no sprite sheet', () => {
    expect(JSON.stringify(layers)).not.toContain('spriteOverrides');
  });
});

/**
 * The vector basemap is production's default (#2515), so the smoke suite's list of services production must never request
 * cannot list it any more: that list fails the production run when a listed service is requested (#1229). The September
 * cache came off it with the gallery entry (#3279): nothing requests that service any more.
 */
describe('the smoke suite allows production the vector basemap (#2515)', () => {
  const developmentOnly = fs.readFileSync(path.join(REPO_ROOT, 'test', 'smoke', 'aggiemap', 'development-only.ts'), 'utf8');

  it('no longer lists the default vector basemap as development-only', () => {
    expect(developmentOnly).not.toContain(`'${VECTOR_SERVICE}'`);
  });

  it('no longer lists the September vector cache, which nothing requests (#3279)', () => {
    expect(developmentOnly).not.toContain("'Hosted/VTBase/VectorTileServer'");
  });
});

describe('the light campus basemap as a gallery choice (#4229)', () => {
  const exported = definitions as unknown as Record<string, unknown>;
  const gallery = exported['aggiemapGalleryBasemaps'] as (
    isTesting: boolean,
    campusLightBasemapUrl?: string
  ) => Array<Basemap & { id: string; title: string }>;
  const light = exported['aggiemapLightBasemap'] as (url: string) => Basemap & { id: string };
  const campus = exported['aggiemapBasemap'] as () => Basemap;

  // Not either environment's real address: this file names no address, and the gallery is given one.
  const URL = 'https://example.invalid/arcgis/rest/services/Hosted/VTLight/VectorTileServer';

  /**
   * #4214 asked for two things - that the parking and event maps open on this basemap, and that it join the list of
   * basemaps a visitor can choose. Only the first was built. 69 definitions opened on it and nothing offered it, so
   * a visitor who switched away could not switch back, and the maps that keep Aggieland could not reach it at all.
   */
  it('is offered on both environments when the gallery is given its address', () => {
    for (const isTesting of [false, true]) {
      expect(gallery(isTesting, URL)).toContainEqual(light(URL));
    }
  });

  it('is not offered to a map that was never given an address, so nothing draws an empty entry', () => {
    for (const isTesting of [false, true]) {
      expect(gallery(isTesting).map((basemap) => basemap.id)).not.toContain(light(URL).id);
    }
  });

  it('leaves Aggieland first, which is the basemap a map opens on', () => {
    for (const isTesting of [false, true]) {
      expect(gallery(isTesting, URL)[0]).toEqual(campus());
    }
  });

  it('comes back as itself when a visitor who chose it returns (#1726)', () => {
    const forSavedId = exported['basemapForSavedId'] as (
      id: string,
      isTesting: boolean,
      campusLightBasemapUrl?: string
    ) => Basemap | string;

    for (const isTesting of [false, true]) {
      expect(forSavedId(light(URL).id, isTesting, URL)).toEqual(light(URL));
    }

    // A map that does not offer it falls back to the campus basemap rather than handing ArcGIS a name it
    // does not know, which would leave the map with no basemap at all.
    expect(forSavedId(light(URL).id, true)).toEqual(campus());
  });
});
