import { APIRequestContext } from '@playwright/test';

import { expect, test } from './fixtures';
import { Connections } from '../../../libs/aggiemap/ngx/common/src/lib/connections';
import { countObjectIds, featureCountParams } from '../../../libs/common/utils/database/src/lib/feature-count';
import { gisHostFor, isDevelopmentUrl, smokeBaseUrl } from './gis-hosts';

/**
 * The GIS team's parking and symbology faults, each checked to still be there, so that the day one is fixed this fails
 * and says which issue to close (#3929, #3825, #3995, #1496).
 *
 * These are faults in what the services publish, not in Aggie Map, so nothing else notices when they are fixed. Each test
 * asserts the fault as its issue records it, asked of the service directly, and when the fault goes its message says
 * what was wrong, that it now looks right, and to close the issue and delete the test.
 *
 * **What the source publishes, not what the map draws.** `marker-size.spec.ts` and `picture-marker-ratio.spec.ts` ask the
 * map what it draws, our own minimum marker size included; #3995's test here asks what the service and the portal item
 * publish, which is what the GIS team changes. Both are needed: the map can look right while the source is still wrong.
 *
 * Production only, as in `gis-faults-routing.spec.ts`: these are production data faults, and the development server
 * publishes its own copies.
 */
test.skip(isDevelopmentUrl(smokeBaseUrl()), "these are production data faults; dev's GIS server publishes its own copies");

const CONNECTIONS = Connections(gisHostFor(smokeBaseUrl()));

/** The layer the Motorcycle Parking map reads, which holds every parking space on campus (about 45,000). */
const SPACES = `${CONNECTIONS.motorcycleParkingUrl}/0`;

/**
 * GETs a service answer, asking again when the service refuses.
 *
 * This server refuses some queries every other time - on 30 November 2026 a count of `Reg` spaces failed 5 times in 9,
 * alternately, while the same count for `M/C` answered 9 of 9 (#4003). A refusal says nothing about the fault, so it is
 * never read as a fix: it is asked again, up to six times, and only a run of six refusals fails, as a refusal.
 */
async function ask<T>(request: APIRequestContext, url: string, params: Record<string, string>): Promise<T> {
  let last = '';

  for (let attempt = 1; attempt <= 6; attempt += 1) {
    const body = (await (await request.get(url, { timeout: 30_000, params: { f: 'json', ...params } })).json()) as T & {
      error?: { code?: number; message?: string };
    };

    if (!body.error) {
      return body;
    }

    last = `${body.error.code} ${body.error.message}`;
    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }

  throw new Error(`${url} refused six times in a row (${last}), so whether its fault is fixed is unknown`);
}

async function count(request: APIRequestContext, where: string): Promise<number> {
  // Counted by ids, not `returnCountOnly`, which some services answer with a wrong 0 (#4147).
  return countObjectIds(
    (await ask<{ objectIds: number[] | null }>(request, `${SPACES}/query`, featureCountParams(where))).objectIds
  );
}

test.describe("the GIS team's parking and symbology faults, each failing once it is fixed", () => {
  /**
   * #3929: the parking-spaces layer spells one space type two ways. On 30 November 2026, 32 spaces were `Regular` and
   * 33,747 were `Reg`. The fix is either the 32 recoded, or `Regular` explained as a type of its own; either way one of
   * these counts reaching zero is the sign.
   */
  test('the parking-spaces layer still codes some spaces Regular beside Reg (#3929)', async ({ request }) => {
    const regular = await count(request, "Spc_Type = 'Regular'");
    const reg = await count(request, "Spc_Type = 'Reg'");

    expect(
      Math.min(regular, reg),
      [
        `#3929 looks fixed: the parking-spaces layer now has ${regular} spaces coded Regular and ${reg} coded Reg.`,
        'When #3929 was filed it had 32 Regular beside 33,747 Reg, one type spelled two ways.',
        'Check the 32 were recoded rather than lost (the total was 44,980 spaces), and that no definition filters on the',
        'spelling that went. Then close #3929 and delete this test.'
      ].join(' ')
    ).toBeGreaterThan(0);
  });

  /**
   * #3825: a motorcycle space's id, level and RNS number are empty on every record. On 30 November 2026 the 1,016
   * `M/C` spaces held only nulls, `''` and `' '` in `Spc_ID_Num`, `Garage_Lvl` and `RNS_Num`, while `LotName` was
   * filled on all of them. So the values are read and trimmed here, rather than counted as not null: 430 of the ids are
   * an empty string, which a null check would count as filled.
   */
  test('no motorcycle space has an id, a level or an RNS number (#3825)', async ({ request }) => {
    const spaces = await count(request, "Spc_Type = 'M/C'");
    expect(spaces, 'the parking-spaces layer lists no motorcycle spaces, so #3825 cannot be checked').toBeGreaterThan(0);

    const filled: string[] = [];

    for (const field of ['Spc_ID_Num', 'Garage_Lvl', 'RNS_Num']) {
      const distinct = await ask<{ features: Array<{ attributes: Record<string, unknown> }> }>(request, `${SPACES}/query`, {
        where: "Spc_Type = 'M/C'",
        outFields: field,
        returnDistinctValues: 'true',
        returnGeometry: 'false'
      });
      const values = distinct.features
        .map((feature) => feature.attributes[field])
        .filter((value) => value !== null && String(value).trim() !== '');

      if (values.length > 0) {
        filled.push(`${field} (${values.slice(0, 3).join(', ')})`);
      }
    }

    expect(
      filled,
      [
        `#3825 looks fixed: motorcycle spaces now have values in ${filled.join(' and ')}, of ${spaces} spaces.`,
        'When #3825 was filed all 1,016 were empty in Spc_ID_Num, Garage_Lvl and RNS_Num, so a popup could name the lot',
        'and never the space. Check the Motorcycle Parking popup shows them, then close #3825 and delete this test.'
      ].join(' ')
    ).toEqual([]);
  });

  /**
   * #3995: Points of Interest publishes a 4-point marker in two places, and the map draws the portal item's. On 30
   * November 2026 the service published an `esriSMS` circle of size 4, and portal item
   * `0e1ee75ef9e6428f9f712351f88f08cb` a `CIMVectorMarker` of size 4. A fix to the service alone changes nothing a
   * visitor sees, so both are asked, and either growing - or the item's own renderer going, so the service's is used -
   * fails this.
   */
  test('Points of Interest still publishes a 4-point marker in its service and its portal item (#3995)', async ({
    request
  }) => {
    const service = await ask<{ drawingInfo?: { renderer?: { symbol?: { size?: number } } } }>(
      request,
      `${CONNECTIONS.poiUrl}/0`,
      {}
    );
    const item = await ask<{
      layers?: Array<{
        id: number;
        layerDefinition?: {
          drawingInfo?: { renderer?: { symbol?: { symbol?: { symbolLayers?: Array<{ type?: string; size?: number }> } } } };
        };
      }>;
    }>(request, 'https://www.arcgis.com/sharing/rest/content/items/0e1ee75ef9e6428f9f712351f88f08cb/data', {});

    const serviceSize = service.drawingInfo?.renderer?.symbol?.size;
    const itemSize = item.layers
      ?.find((layer) => layer.id === 0)
      ?.layerDefinition?.drawingInfo?.renderer?.symbol?.symbol?.symbolLayers?.find(
        (symbolLayer) => symbolLayer.type === 'CIMVectorMarker'
      )?.size;

    expect(
      { service: serviceSize, item: itemSize },
      [
        `#3995 looks fixed, or half fixed: Points of Interest now publishes a marker of ${serviceSize ?? 'no size'} in`,
        `its service and ${itemSize ?? 'no CIM marker'} in its portal item.`,
        'When #3995 was filed both were 4 points, near-invisible beside the 14-point entrance markers, and the map draws',
        "the item's. Both must be legible: if only one changed, ask the GIS team for the other.",
        'Once both are, remove minimumMarkerSize from the Points of Interest definition (PR 4001) and check',
        'marker-size.spec.ts, then close #3995 and delete this test.'
      ].join(' ')
    ).toEqual({ service: 4, item: 4 });
  });

  /**
   * #1496: the Football micromobility routes draw as a 15-point slab. Their portal items hold the authored
   * `CIMLineSymbol` - a 1.95-point stroke with arrowheads of size 15 at its ends - and the service definitions
   * flattened it into a plain `esriSLS` line 15 points wide, the arrowhead's size taken as the width. On 30 November
   * 2026 both services still published that.
   */
  test('the Football micromobility route services still publish a 15-point flat line (#1496)', async ({ request }) => {
    const root = 'https://gis.tamu.edu/arcgis/rest/services/Hosted';
    const flattened: string[] = [];

    for (const layer of ['FBike_entry/FeatureServer/1', 'FBike_exit/FeatureServer/2']) {
      const definition = await ask<{ drawingInfo?: { renderer?: { symbol?: { type?: string; width?: number } } } }>(
        request,
        `${root}/${layer}`,
        {}
      );
      const symbol = definition.drawingInfo?.renderer?.symbol;

      if (symbol?.type === 'esriSLS' && symbol.width === 15) {
        flattened.push(layer);
      }
    }

    expect(
      flattened,
      [
        `#1496 looks fixed: ${flattened.length ? `only ${flattened.join(' and ')} still publishes` : 'neither route service publishes'}`,
        'the flattened 15-point line.',
        'When #1496 was filed, FBike_entry/1 and FBike_exit/2 published an esriSLS line 15 points wide, the arrowhead size',
        'taken as the width of a 1.95-point line. Open the Football micromobility map and check the routes draw thin with',
        'arrowheads, then close #1496 and delete this test.'
      ].join(' ')
    ).toEqual(['FBike_entry/FeatureServer/1', 'FBike_exit/FeatureServer/2']);
  });
});
