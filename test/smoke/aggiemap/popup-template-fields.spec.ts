import * as fs from 'fs';
import * as path from 'path';

import { expect, test } from '@playwright/test';

// connections.ts has no imports, so it loads here without the Angular dependency graph (see services.spec.ts).
import { Connections } from '../../../libs/aggiemap/ngx/common/src/lib/connections';

import { DEFINITIONS_DIR } from './definitions';
import { gisHostFor, smokeBaseUrl } from './gis-hosts';
import { serviceLayers } from './service-layers';

/**
 * Every field a popup template names is a field its own layer publishes (#4187).
 *
 * `resolvePopupData` and `renderTemplateRows` look attribute names up **case-sensitively**, and a name that resolves
 * to nothing is not an error: a description line whose value is empty is dropped (#2816), and a title keeps the raw
 * template. So a single wrong letter shows a visitor the literal text `{attributes.Event} Parking` as a popup title,
 * and silently removes the lines under it. That is what the Aggieland Saturday map did with `Event`, `Type`, `Notes`,
 * `StopType`, `StopName` and `Route` against a service that publishes `event`, `type`, `notes`, `stoptype`,
 * `stopname` and `route` - since the file was added in March 2025.
 *
 * Nothing caught it because nothing compared the two. The suite asks whether a service answers, and whether a popup
 * opens; it never asked whether the names in the template are names the layer has. This does, by asking the service.
 *
 * **Case matters here on purpose.** `metadataProblems` in `service-layers.ts` compares field names case-insensitively,
 * because the service itself is not strict about what it calls its own `displayField`. The application is strict:
 * `attributes` is a plain object and `attributes.Type` is not `attributes.type`. A check that ignored case would have
 * passed this bug.
 *
 * **Not a casing rule.** Capitalised field names are correct on plenty of maps - `ev-chargers` reads `EV_Network` and
 * `Ch_Level`, the parking maps read `LotName`, `sustainable-transportation` reads `Bike_Sta_Name`. The only thing that
 * decides a name is right is the service.
 *
 * Needs no browser and no screenshots. Read-only.
 */

const BASE_URL = smokeBaseUrl();
const GIS_HOST = gisHostFor(BASE_URL);

/** A layer of one map that declares a popup template, with the attribute names that template names. */
interface TemplatedLayer {
  file: string;
  /** The `Connections` key the file's service URL comes from, e.g. `aggielandSaturdayUrl`. */
  connection: string;
  /** The layer's index within that service, e.g. 3. */
  layerId: number;
  /** Every distinct `{attributes.X}` name in the layer's `popupData`. */
  attributes: string[];
}

/**
 * The maps this check covers.
 *
 * Scoped deliberately. The parse below reads two URL shapes - a layer index written into the definitions object, and
 * a layer source pointing at it - and those two cover this map. Widening it to all eighty definitions files is a
 * check of its own, with its own parse and its own findings to triage, and is #4188 rather than part of this fix.
 */
const COVERED = new Set(['aggieland-saturday.definitions.ts']);

/** `{attributes.X}` names in a chunk of definitions source, in order, without duplicates. */
function attributeNames(source: string): string[] {
  return [...new Set([...source.matchAll(/\{attributes\.([A-Za-z0-9_]+)\}/g)].map((match) => match[1]))];
}

/**
 * The `LayerSource[]` array bodies in a file, so a template is only ever read inside a layer source.
 *
 * Bounded deliberately. The first version of this matched from a `url:` to the next `},` and read the Points of
 * Interest layer's template onto the Bus Routes layer above it, which declares no popup at all - a `native: { ... }`
 * block closes without a trailing comma, so the non-greedy match ran straight past the end of its own layer. It
 * reported a fault on the right file, the right field and the wrong layer. Splitting on the array first means a
 * block cannot run past its own layer, whatever its last property is.
 */
function layerSourceBlocks(source: string): string[] {
  const blocks: string[] = [];

  for (const array of source.matchAll(/: LayerSource\[\] = \[\n([\s\S]*?)\n\];/g)) {
    // Each element of the array starts at two-space indentation. Split on that, so one element is one block.
    blocks.push(...array[1].split(/\n {2}\},?\n {2}\{\n/).map((block) => block.replace(/^\s*\{\n/, '')));
  }

  return blocks;
}

/**
 * The templated layers one definitions file declares.
 *
 * Throws rather than returning nothing when it cannot read a file it was asked to read: a parser that silently skips
 * reports a pass over nothing, which is how #4018's unreadable map went untested.
 */
function templatedLayersOf(file: string, source: string): TemplatedLayer[] {
  const connection = source.match(/=\s*Connections\.(\w+);/)?.[1];

  if (!connection) {
    throw new Error(`${file}: no "Connections.<name>" service URL found, so its popup templates cannot be checked`);
  }

  // `EVENT_PARKING: { ... url: `${eventUrl}/3` }` - the layer index each named definition stands for.
  const indexOf = new Map<string, number>();

  for (const match of source.matchAll(/(\w+):\s*\{[^{}]*?url:\s*`\$\{\w+\}\/(\d+)`/g)) {
    indexOf.set(match[1], Number(match[2]));
  }

  const layers: TemplatedLayer[] = [];

  for (const block of layerSourceBlocks(source)) {
    if (!block.includes('popupData')) {
      continue;
    }

    const url = block.match(/url:\s*(?:\w+\.(\w+)\.url|`\$\{\w+\}\/(\d+)`)/);

    if (!url) {
      throw new Error(`${file}: a layer source declares a popup template but no URL this check can resolve`);
    }

    const [, named, direct] = url;
    const layerId = direct !== undefined ? Number(direct) : indexOf.get(named);

    if (layerId === undefined) {
      throw new Error(`${file}: a layer source with a popup template names "${named}", which has no layer index`);
    }

    const attributes = attributeNames(block);

    if (attributes.length > 0) {
      layers.push({ file, connection, layerId, attributes });
    }
  }

  return layers;
}

const templated = [...COVERED]
  .map((file) => ({ file, full: path.join(DEFINITIONS_DIR, file) }))
  .flatMap(({ file, full }) => templatedLayersOf(file, fs.readFileSync(full, 'utf8')));

test.describe('popup templates name fields their layer publishes (#4187)', () => {
  test('every covered map declares templated layers, so this check is not passing over nothing', () => {
    expect(templated.length).toBeGreaterThan(0);

    for (const file of COVERED) {
      expect(templated.filter((layer) => layer.file === file).length, `${file} declares no popup templates`).toBeGreaterThan(
        0
      );
    }
  });

  for (const layer of templated) {
    test(`${layer.file} layer ${layer.layerId}: ${layer.attributes.join(', ')}`, async ({ request }) => {
      const serviceUrl = (Connections(GIS_HOST) as unknown as Record<string, string>)[layer.connection];

      expect(serviceUrl, `${layer.file}: Connections has no "${layer.connection}"`).toBeTruthy();

      const layers = await serviceLayers(request, serviceUrl);
      const published = layers.find((candidate) => candidate.id === layer.layerId);

      expect(published?.metadata?.fields, `${serviceUrl}/${layer.layerId} published no field list`).toBeTruthy();

      const fields = new Set((published?.metadata?.fields ?? []).map((field) => field.name));
      const missing = layer.attributes.filter((name) => !fields.has(name));

      expect(
        missing,
        `${layer.file} layer ${layer.layerId} names ${missing.join(', ')}, which ${serviceUrl}/${layer.layerId} does not publish. ` +
          `It publishes: ${[...fields].join(', ')}`
      ).toEqual([]);
    });
  }
});
