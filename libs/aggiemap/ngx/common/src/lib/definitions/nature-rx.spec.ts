import { DEVELOPMENT_ONLY_LAYER_SOURCES, developmentOnlySearchSources } from '../development-only-sources';
import { factory } from '../utils/definitionFactory';

const NATURE_RX = 'https://gis.tamu.edu/arcgis/rest/services/Hosted/NatureRx_view/FeatureServer/0';

describe('Nature Rx (#2630)', () => {
  it('reads the production service on a production build', () => {
    expect(factory({ environment: 'prod' }).Definitions.NATURE_RX.url).toBe(NATURE_RX);
  });

  // The development GIS server has this service but answers "Token Required", so a `${gisHost}` URL would
  // draw nothing on development. It is named on gis.tamu.edu outright, as lactation rooms are, and a
  // development build reads production's spaces.
  it('reads the same production service on a development build', () => {
    expect(factory({ environment: 'dev' }).Definitions.NATURE_RX.url).toBe(NATURE_RX);
  });

  // Read from a development build, which since #4174 is the same build every environment gets.
  it('is on the main map, listed and off until a visitor turns it on', () => {
    const { LayerSources, Definitions } = factory({ environment: 'dev' });
    const layer = LayerSources.find((source) => source.id === Definitions.NATURE_RX.layerId);

    expect(layer).toBeDefined();
    expect(layer.title).toBe('Nature Spaces');
    expect(layer.url).toBe(NATURE_RX);
    expect(layer.listMode).toBe('show');
    expect(layer.visible).toBe(false);
  });

  it('is searchable by name and by key word, and has an exact source for a shared link', () => {
    const { SearchSources } = factory({ environment: 'dev' });

    const search = SearchSources.find((source) => source.source === 'nature-rx');
    const exact = SearchSources.find((source) => source.source === 'nature-rx-exact');

    expect(search).toBeDefined();
    expect(search.searchActive).toBe(true);
    expect(JSON.stringify(search.queryParams)).toContain('area_name');
    expect(JSON.stringify(search.queryParams)).toContain('key_words');

    expect(exact).toBeDefined();
    expect(exact.searchActive).toBe(false);
    expect(exact.urlQueryParam).toBe('naturerx');
  });
});

/**
 * Nature Rx went to production on 9 December 2026 (#4174). It was held back by #2673 from 6 November, because the
 * feature was unfinished - the service was always production's own and public, so what was gated was readiness, not
 * availability. The GIS team confirmed the photographs are good enough, and the maintainer released it.
 *
 * These assertions are the same ones #2673 wrote, inverted. They are kept rather than deleted because the way to get
 * a promotion wrong is to half-do it: a layer taken out of `DEVELOPMENT_ONLY_LAYER_SOURCES` but left out of the
 * bundle some other way reads as released and is not, and #1090 is the standing reminder of what that costs - the
 * Bus Routes tab shipped as a button apologising for being unavailable, because nothing asserted what the production
 * build actually offered.
 *
 * So both sides are still asserted, now in the other direction: present where the public is, present where the work
 * is, and named by no list that holds anything back.
 */
describe('Nature Rx is on every environment (#4174)', () => {
  const natureRx = (build: ReturnType<typeof factory>) => ({
    layer: build.LayerSources.find((source) => source.id === build.Definitions.NATURE_RX.layerId),
    search: build.SearchSources.find((source) => source.source === 'nature-rx'),
    exact: build.SearchSources.find((source) => source.source === 'nature-rx-exact')
  });

  it('is present on a production build: in Layers, searchable, and behind a shared link', () => {
    const { layer, search, exact } = natureRx(factory({ environment: 'prod' }));

    expect(layer).toBeDefined();
    expect(search).toBeDefined();
    expect(exact).toBeDefined();
  });

  it('is present on a development build, as it has been since #2630', () => {
    const { layer, search, exact } = natureRx(factory({ environment: 'dev' }));

    expect(layer).toBeDefined();
    expect(search).toBeDefined();
    expect(exact).toBeDefined();
  });

  it('is present on the local serve, which otherwise behaves as production', () => {
    const { layer, search, exact } = natureRx(factory({ environment: 'prod', includeDevelopmentOnly: true }));

    expect(layer).toBeDefined();
    expect(search).toBeDefined();
    expect(exact).toBeDefined();
  });

  // The gate is a list, so the thing most likely to go wrong is an entry outliving what it was for. Micromobility
  // joined it for #2739 and left in #2895; Nature Rx joined it for #2673 and leaves now, which empties it. An empty
  // list is the honest state - nothing is held back today - and it is asserted so that the next entry is a
  // deliberate act rather than a revival of this one.
  it('is named by no list that holds a layer back, and nothing else is either', () => {
    expect(DEVELOPMENT_ONLY_LAYER_SOURCES).toEqual([]);
    expect(developmentOnlySearchSources()).toEqual([]);
  });

  // A production build must offer exactly what a development build does, now that nothing is held back. Asserted on
  // the counts rather than the two Nature Rx sources alone, because the failure this guards against is a production
  // build quietly losing something else to the same mechanism.
  it('gives a production build the same layers and search sources as a development one', () => {
    const prod = factory({ environment: 'prod' });
    const dev = factory({ environment: 'dev' });

    expect(prod.LayerSources.map((source) => source.id).sort()).toEqual(dev.LayerSources.map((source) => source.id).sort());
    expect(prod.SearchSources.map((source) => source.source).sort()).toEqual(
      dev.SearchSources.map((source) => source.source).sort()
    );
  });
});
