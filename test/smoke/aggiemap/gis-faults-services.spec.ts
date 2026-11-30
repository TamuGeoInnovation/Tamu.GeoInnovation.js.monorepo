// common-utils-database.ts has no imports, so the where-clause the search service builds is built here by the same code.
import { makeWhere } from '../../../libs/common/utils/database/src/lib/common-utils-database';

import { APIRequestContext } from '@playwright/test';

import { expect, test } from './fixtures';
import { isDevelopmentUrl, smokeBaseUrl } from './gis-hosts';

/**
 * Faults in the GIS team's services that the application works around or cannot, each asserted to be still there
 * (the maintainer's decision, 30 November 2026). Twenty of the thirty open bugs were the GIS team's and nothing watched
 * them, so when one was fixed nobody noticed and its issue stayed open.
 *
 * Each test asks the service the question its issue records and **passes while the fault is there**. When the GIS team
 * fixes it, the test fails, and its message says what was wrong, that it now looks right, and which issue to close.
 * That failure is good news: close the issue, delete the test, and see whether the workaround it names can go too.
 *
 * Each one fails only in the direction a fix takes. A refused or slow request can make a fault look present, never
 * fixed, so the server's occasional refusals (#4003) cannot turn these red by chance.
 */

/** Production's Transportation host, which these faults are on whatever environment the run is aimed at. */
const TRANSPORTATION = 'https://arc.ts.tamu.edu/arcgis/rest/services';

/** Whether this run is aimed at development, whose build reads Transportation's development services instead. */
const DEVELOPMENT = isDevelopmentUrl(smokeBaseUrl());

async function askJson(
  request: APIRequestContext,
  url: string,
  params: Record<string, string> = {}
): Promise<{
  error?: { code?: number; message?: string };
  [key: string]: unknown;
}> {
  const response = await request.get(url, { params: { f: 'json', ...params }, timeout: 60_000 });

  expect(response.ok(), `${url} could not be asked (HTTP ${response.status()}), so this check learned nothing`).toBe(true);

  return response.json();
}

/**
 * #2670: a production build of UES Operations reads three Transportation services that answer "Token Required", so their
 * layers cannot draw on production at all. Asked on 30 November 2026, `arc.ts.tamu.edu` answers 499 for every
 * `TS/<service>/MapServer` and 404 "Service not found" for every `TS/<service>/MapServer/<layer>`, real or made up,
 * and its root does not list the TS folder: none of it is public. So this cannot tell whether the services exist, only
 * that they still cannot be read without a token, and it fails the day one of them can.
 */
test('#2670: the TS services UES reads still answer only with a token', async ({ request }) => {
  test.skip(DEVELOPMENT, "development's build reads Transportation's development services, where all three are public");

  const services = ['TS/TS_Main/MapServer', 'TS/TS_Bicycles/MapServer', 'TS/MoveInMoveOut/MapServer'];

  for (const service of services) {
    const body = await askJson(request, `${TRANSPORTATION}/${service}`);

    expect(
      body.error?.code,
      `${TRANSPORTATION}/${service} now answers without a token (${JSON.stringify(body).slice(0, 200)}). #2670 asked ` +
        'Transportation to publish the three TS services UES Operations reads, and this one is readable now. Check that ' +
        'UES Operations on production draws the layers it reads from it (for TS_Bicycles, that layer 3 is bike racks, ' +
        'not bike lanes: #1122), then close #2670 and delete this test.'
    ).toBe(499);
  }
});

/**
 * #3879: two UES Operations searches compare a number field as text, `UPPER(<field>) LIKE '%<text>%'`, which the
 * service refuses, so they find nothing. Asked on 30 November 2026 with a value each layer holds: refused every time,
 * while the same value asked as a number found its feature. Sent here exactly as the search service builds it.
 */
test('#3879: the two UES searches on number fields are still refused', async ({ request }) => {
  const UES = 'https://pgis-arc-p1.apogee.tamu.edu/arcgis/rest/services/Production_UES_Operations_Map/MapServer';

  // As apps/ues-operations-angular/src/environments/definitions.ts declares them, with a value each layer holds.
  const searches = [
    { name: 'Domestic Cold Water', layer: 1, key: 'OBJECTID', value: '3' },
    { name: 'UES Natural Gas Meters', layer: 38, key: 'Meter_Number', value: '107173' }
  ];

  for (const search of searches) {
    const url = `${UES}/${search.layer}`;
    const layer = (await askJson(request, url)) as { fields?: Array<{ name: string; type: string }> };
    const type = layer.fields?.find((field) => field.name === search.key)?.type;

    expect(
      ['esriFieldTypeOID', 'esriFieldTypeInteger', 'esriFieldTypeSmallInteger', 'esriFieldTypeDouble'],
      `${search.name}'s ${search.key} is no longer a number field at ${url}: it is ${type}. #3879's searches compared it ` +
        'as text, which the service refused. If it is text now, the search may work as written: search it for ' +
        `"${search.value}" in UES Operations on production, and if it finds it, close #3879 and delete this test.`
    ).toContain(type);

    const where = makeWhere([search.key], [search.value], ['LIKE'], ['includes'], ['UPPER']);
    const answer = (await askJson(request, `${url}/query`, {
      where,
      outFields: '*',
      returnGeometry: 'false',
      resultRecordCount: '5'
    })) as { features?: unknown[] };

    expect(
      answer.features?.length ?? 0,
      `${search.name}'s search (${where}) now finds ${answer.features?.length} features at ${url}, though ${search.key} ` +
        `is still a number field. #3879's two UES searches were refused for comparing a number as text, and the service ` +
        'accepts it now. Search it in UES Operations on production, then close #3879 and delete this test.'
    ).toBe(0);
  }
});

/**
 * #3941: in Transportation's `Hosted/Bus_Routes_view`, layer 0 (stops) lists the three night routes without the `NW`
 * that layer 1 (routes) gives them, and no stop lists `15R`. Asked on 30 November 2026 of production's Transportation
 * host - the wrong host answers "Service not found", which reads as the layer being gone.
 */
test('#3941: Bus_Routes_view still spells the night routes two ways, and 15R has no stops', async ({ request }) => {
  test.skip(DEVELOPMENT, "the fault is in production's view on Transportation's host, which development does not read");

  const VIEW = `${TRANSPORTATION}/Hosted/Bus_Routes_view/FeatureServer`;
  const routes = ((
    await askJson(request, `${VIEW}/1/query`, { where: '1=1', outFields: 'routenum', returnGeometry: 'false' })
  ).features ?? []) as Array<{ attributes: { routenum: string } }>;
  const stops = ((
    await askJson(request, `${VIEW}/0/query`, {
      where: '1=1',
      outFields: 'route',
      returnGeometry: 'false',
      resultRecordCount: '2000'
    })
  ).features ?? []) as Array<{ attributes: { route: string | null } }>;

  expect(routes.length, `${VIEW}/1 listed no routes, so this check learned nothing`).toBeGreaterThan(0);
  expect(stops.length, `${VIEW}/0 listed no stops, so this check learned nothing`).toBeGreaterThan(0);

  // By whole comma-separated entry, as the issue counted: "0104" must not match inside "10104".
  const lists = stops.map((stop) =>
    String(stop.attributes.route ?? '')
      .split(',')
      .map((code) => code.trim())
  );
  const stopsNaming = (code: string) => lists.filter((list) => list.includes(code)).length;
  const codes = routes.map((route) => String(route.attributes.routenum));

  for (const night of ['NW0104', 'NW0305', 'NW4041']) {
    const named = codes.includes(night) ? stopsNaming(night) : null;

    expect(
      named,
      `${night} has ${named === null ? 'gone from' : `${named} stops naming it in`} ${VIEW}. #3941 asked Transportation to ` +
        `spell the night routes the same in both layers: stops listed ${night} as ${night.slice(2)}. Check the bus routes ` +
        'and their stops on production, then close #3941 and delete this test.'
    ).toBe(0);
  }

  const friday = codes.includes('15R') ? stopsNaming('15R') : null;

  expect(
    friday,
    `15R has ${friday === null ? 'gone from' : `${friday} stops naming it in`} ${VIEW}. #3941 asked which stops serve ` +
      '15R, Old Army on Friday, which had none. Check its stops on production, then close #3941 and delete this test.'
  ).toBe(0);
});
