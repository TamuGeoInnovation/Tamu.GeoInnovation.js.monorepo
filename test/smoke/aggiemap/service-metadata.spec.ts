import { expect, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

import { Connections } from '../../../libs/aggiemap/ngx/common/src/lib/connections';

import { retiredConnections } from './retired';
import { askCount, countQueryProblem, metadataProblems, serviceLayers } from './service-layers';
import type { LayerMetadata, MetadataProblem } from './service-layers';
import { gisHostFor, smokeBaseUrl } from './gis-hosts';

/**
 * A service describes itself consistently (#2511).
 *
 * Two faults on the baseball views, both after one republish, both invisible to every other check: portal
 * renderers keyed on fields the layer no longer has (#2500, `portal-renderers.spec.ts`) and a layer declaring
 * an `objectIdField` it does not have, so every query to it fails (#2510). Per layer of every hosted service:
 *
 * 1. `objectIdField` is one of the layer's `fields`;
 * 2. `displayField`, where one is set, is one of its `fields` (otherwise a popup title reads blank);
 * 3. `where=1=1`, the simplest question there is, is answered, asked for ids (#4147). A service can answer it with
 *    an error under a 200 status, so the body is read.
 *
 * No browser, so builder-gated maps are covered, which `map-layers.spec.ts` skips (#2467). Read-only. The
 * metadata comes from `service-layers.ts`, shared with `portal-renderers.spec.ts`.
 */

const BASE_URL = smokeBaseUrl();

/** The application chooses its GIS host from its own hostname (see `services.spec.ts`). */
const GIS_HOST = gisHostFor(BASE_URL);

/**
 * Known failures in this environment, by `<connection name>/<layer id>/<check>`, each with the issue that tracks it
 * (environments.json `allowedServiceMetadataFailures`). The check still runs and is annotated on the test, so it is
 * suppressed, not skipped.
 */
function allowedFailures(): Record<string, string> {
  const environments: Record<string, { baseUrl: string; allowedServiceMetadataFailures?: Record<string, string> }> =
    JSON.parse(fs.readFileSync(path.join(__dirname, 'environments.json'), 'utf8'));

  return (
    Object.values(environments).find((env) => env.baseUrl.replace(/\/$/, '') === BASE_URL)?.allowedServiceMetadataFailures ??
    {}
  );
}

const ALLOWED = allowedFailures();

const RETIRED = retiredConnections();

const connections = Connections(GIS_HOST) as unknown as Record<string, unknown>;
const services = Object.entries(connections).filter(
  (entry): entry is [string, string] =>
    typeof entry[1] === 'string' && /^https?:\/\/.*\/(Feature|Map)Server(\/\d+)?$/.test(entry[1])
);

const layer = (overrides: Partial<LayerMetadata>): LayerMetadata => ({
  name: 'Gate/Road Closure',
  objectIdField: 'objectid',
  fields: [{ name: 'objectid' }, { name: 'name' }],
  ...overrides
});

test.describe(`a service describes itself consistently (${GIS_HOST})`, () => {
  test('objectIdField must be one of the layer fields (#2510)', () => {
    // The production layer: objectid_1 declared, objectid present.
    expect(metadataProblems(layer({ objectIdField: 'objectid_1' }))).toEqual([
      { check: 'objectIdField', message: 'objectIdField "objectid_1" is not one of its fields' }
    ]);
    expect(metadataProblems(layer({ objectIdField: 'OBJECTID', fields: [{ name: 'objectid' }] }))).toEqual([]);
    expect(metadataProblems(layer({ objectIdField: undefined }))).toEqual([]);
  });

  test('displayField, where set, must be one of the layer fields', () => {
    expect(metadataProblems(layer({ displayField: 'title' }))).toEqual([
      { check: 'displayField', message: 'displayField "title" is not one of its fields' }
    ]);
    expect(metadataProblems(layer({ displayField: 'Name' }))).toEqual([]);
    expect(metadataProblems(layer({ displayField: '' }))).toEqual([]);
  });

  test('a layer that is consistent, or that could not be read, has no problem', () => {
    expect(metadataProblems(layer({ displayField: 'name' }))).toEqual([]);
    expect(metadataProblems(null)).toEqual([]);
    expect(metadataProblems({ error: { code: 400 } })).toEqual([]);
  });

  test('the count query fails on an error body, a bad status or no count, and passes on a count', () => {
    const error = { code: 500, message: 'JSONObject["objectid_1"] not found.' };

    expect(countQueryProblem({ ok: true, status: 200, body: { error } })?.message).toContain(
      'error 500: JSONObject["objectid_1"] not found.'
    );
    expect(countQueryProblem({ ok: false, status: 503, body: null })?.message).toContain('HTTP 503');
    expect(countQueryProblem({ ok: true, status: 200, body: {} })?.message).toContain('no count');
    expect(countQueryProblem({ ok: true, status: 200, body: { count: 0 } })).toBeNull();
    expect(countQueryProblem({ ok: true, status: 200, body: { count: 3 } })).toBeNull();
  });

  test('connections.ts yields hosted services to check', () => {
    // Guards against an import or filter change silently reducing this to zero tests.
    expect(services.length, 'no service URLs were read from connections.ts').toBeGreaterThan(20);
  });

  for (const [name, url] of services) {
    test(`${name}: every layer's objectIdField and displayField are its fields, and it answers a count`, async ({
      request
    }) => {
      const retiredIn = RETIRED.get(name);

      test.skip(retiredIn !== undefined, `used only by retired maps: ${retiredIn?.join(', ')}`);

      const layers = await serviceLayers(request, url);
      const found: Array<MetadataProblem & { key: string; layer: string }> = [];

      for (const entry of layers) {
        if (!entry.metadata || entry.metadata.error) {
          continue;
        }

        const label = `"${entry.metadata.name ?? entry.id}"`;
        const problems = metadataProblems(entry.metadata);
        // Asked again once when the server refuses it at random (#2616).
        const count = countQueryProblem(await askCount(request, entry.url, undefined, entry.metadata));

        for (const problem of count ? [...problems, count] : problems) {
          found.push({ ...problem, key: `${name}/${entry.id}/${problem.check}`, layer: label });
        }
      }

      const unexplained = found.filter((problem) => !ALLOWED[problem.key]);

      for (const known of found.filter((problem) => ALLOWED[problem.key])) {
        test.info().annotations.push({
          type: 'known failure',
          description: `${known.key} ${known.layer}: ${known.message} (${ALLOWED[known.key]})`
        });
      }

      for (const key of Object.keys(ALLOWED).filter((entry) => entry.startsWith(`${name}/`))) {
        if (!found.some((problem) => problem.key === key)) {
          test.info().annotations.push({
            type: 'known failure now fixed',
            description: `${key} is clean; remove it from allowedServiceMetadataFailures (${ALLOWED[key]})`
          });
        }
      }

      expect(
        unexplained.map((problem) => `${problem.key} ${problem.layer}: ${problem.message}`),
        `${name}: ${url} describes itself inconsistently`
      ).toEqual([]);
    });
  }
});

/**
 * The count is asked again once when the server refuses it, which it does at random about one count in a hundred (#2616).
 * No network: a fake server that refuses as the GIS server does.
 */
test.describe('askCount', () => {
  const refusal = { error: { code: 400, message: 'Unable to complete operation.', details: [] } };
  /** A layer that publishes an objectIdField, as most do: its refusals are refusals, never counted past (#4147). */
  const WITH_IDS = { objectIdField: 'OBJECTID' };
  const server = (...answers: Array<unknown>) => {
    const asked: Array<string> = [];

    return {
      asked,
      get: async (url: string) => {
        asked.push(url);
        const body = answers.shift();

        return { ok: () => true, status: () => 200, json: async () => body };
      }
    } as unknown as Parameters<typeof askCount>[0] & { asked: Array<string> };
  };

  test('asks again once after a refusal, and takes the second answer', async () => {
    const fake = server(refusal, { objectIds: Array.from({ length: 61 }, (_, i) => i + 1) });
    const answer = await askCount(fake, 'https://gis.example/MapServer/48', async () => undefined, WITH_IDS);

    expect(answer.body).toEqual({ count: 61 });
    expect(countQueryProblem(answer)).toBeNull();
    expect(fake.asked).toHaveLength(2);
  });

  test('reports a layer that refuses twice', async () => {
    const fake = server(refusal, refusal);
    const answer = await askCount(fake, 'https://gis.example/MapServer/48', async () => undefined, WITH_IDS);

    expect(countQueryProblem(answer)?.message).toContain('Unable to complete operation');
    expect(fake.asked).toHaveLength(2);
  });

  test('asks again once when the count goes unanswered, and still fails on a second timeout', async () => {
    let asked = 0;
    const slowOnce = {
      get: async () => {
        asked++;

        if (asked === 1) {
          throw new Error('apiRequestContext.get: Timeout 30000ms exceeded.');
        }

        return { ok: () => true, status: () => 200, json: async () => ({ objectIds: [1, 2, 3, 4, 5, 6, 7] }) };
      }
    } as unknown as Parameters<typeof askCount>[0];

    expect((await askCount(slowOnce, 'https://gis.example/MapServer/19', async () => undefined)).body).toEqual({ count: 7 });
    expect(asked).toBe(2);

    const slowAlways = {
      get: async () => {
        throw new Error('apiRequestContext.get: Timeout 30000ms exceeded.');
      }
    } as unknown as Parameters<typeof askCount>[0];

    await expect(askCount(slowAlways, 'https://gis.example/MapServer/19', async () => undefined)).rejects.toThrow(/Timeout/);
  });

  test('counts by ids, so a service that answers a count with a wrong 0 still reads its true number (#4147)', async () => {
    // TS_Events/RetireeParking/MapServer/0 on 8 December 2026: `returnCountOnly` said 0 seven times in thirty, while
    // its 44 ids came back every time.
    const ids = Array.from({ length: 44 }, (_, i) => i + 1);
    const asked: Array<Record<string, string>> = [];
    const retiree = {
      get: async (_url: string, options?: { params?: Record<string, string> }) => {
        const params = options?.params ?? {};
        asked.push(params);

        const body = params['returnCountOnly'] === 'true' ? { count: 0 } : { objectIdFieldName: 'OBJECTID', objectIds: ids };

        return { ok: () => true, status: () => 200, json: async () => body };
      }
    } as unknown as Parameters<typeof askCount>[0];

    const answer = await askCount(
      retiree,
      'https://gis.example/TS_Events/RetireeParking/MapServer/0',
      async () => undefined
    );

    expect(answer.body).toEqual({ count: 44 });
    expect(asked.map((params) => params['returnCountOnly'])).not.toContain('true');
  });

  test('counts a layer that publishes no objectIdField by returnCountOnly, once, not as a refusal (#4147)', async () => {
    // FCOR/MapInfo_20190529/MapServer/4, Emergency Phone, on 14 December 2026: no objectIdField, ids refused with 400
    // "Unable to complete operation." every time - the random refusal's own words - and returnCountOnly 242.
    const asked: Array<string> = [];
    const phones = {
      get: async (url: string, options?: { params?: Record<string, string> }) => {
        const params = options?.params ?? {};
        const kind = !url.endsWith('/query') ? 'metadata' : params['returnCountOnly'] === 'true' ? 'count' : 'ids';
        asked.push(kind);

        const body =
          kind === 'metadata'
            ? { name: 'Emergency Phone', fields: [{ name: 'Name' }] }
            : kind === 'count'
              ? { count: 242 }
              : refusal;

        return { ok: () => true, status: () => 200, json: async () => body };
      }
    } as unknown as Parameters<typeof askCount>[0];

    const answer = await askCount(phones, 'https://gis.example/FCOR/MapInfo_20190529/MapServer/4', async () => undefined);

    expect(answer.body).toEqual({ count: 242 });
    expect(countQueryProblem(answer)).toBeNull();
    expect(asked).toEqual(['ids', 'metadata', 'count']);
  });

  test('does not ask again for any other answer', async () => {
    const fake = server({ error: { code: 400, message: 'Invalid or missing input parameters.' } });

    await askCount(fake, 'https://gis.example/MapServer/2', async () => undefined, WITH_IDS);
    expect(fake.asked).toHaveLength(1);
  });
});
