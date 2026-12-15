import { expect, test } from '@playwright/test';

import { smokeBaseUrl } from './gis-hosts';
import { featureCountAnswer, featureCountParams } from '../../../libs/common/utils/database/src/lib/feature-count';

/**
 * The GIS team's open data faults in Campus Structures and the satellite-campus layers, each asserted as it
 * stands so that **a fix fails this check and says so** (the maintainer's decision, 30 November 2026).
 *
 * Twenty of the thirty open bugs are the GIS team's, and before this nothing in the suite watched any of
 * them: when they fixed one, nobody found out and the issue stayed open. `services.spec.ts` already ends its
 * own check the same way - "answers again; remove it from allowedServiceFailures" - and this is that pattern
 * applied to data rather than to availability.
 *
 * So each test here is **expected to fail one day**, and the failure is good news. Its message says what was
 * wrong, that the service now looks right, and which issue to close.
 *
 * These ask the production GIS services directly, not the application, so they do not vary by environment and
 * run once, on production. Nothing in this file reads a page.
 */

const GIS = 'https://gis.tamu.edu/arcgis/rest/services';
const STRUCTURES = `${GIS}/Hosted/VTBase4/FeatureServer/0`;
const DC_BUSH = `${GIS}/Hosted/DCBush/FeatureServer/0`;
const RESTROOMS = `${GIS}/FCOR/MapInfo_20190529/MapServer/1`;

/** Asked of production regardless of which environment is under test, so only production's run does it. */
function productionOnly(): boolean {
  return new URL(smokeBaseUrl()).hostname === 'aggiemap.tamu.edu';
}

async function count(
  request: { get: (url: string) => Promise<{ json: () => Promise<unknown> }> },
  layer: string,
  where: string
): Promise<number> {
  // Counted by ids, not `returnCountOnly`, which some services answer with a wrong 0 (#4147).
  const url = `${layer}/query?${new URLSearchParams(featureCountParams(where))}`;
  const body = featureCountAnswer(await (await request.get(url)).json()) as { count?: number; error?: { message?: string } };

  if (typeof body.count !== 'number') {
    throw new Error(`${layer} would not count ${where}: ${body.error?.message ?? JSON.stringify(body)}`);
  }

  return body.count;
}

async function rows(
  request: { get: (url: string) => Promise<{ json: () => Promise<unknown> }> },
  layer: string,
  where: string,
  fields: string
): Promise<Array<Record<string, unknown>>> {
  const url = `${layer}/query?where=${encodeURIComponent(where)}&outFields=${fields}&returnGeometry=false&f=json`;
  const body = (await (await request.get(url)).json()) as {
    features?: Array<{ attributes: Record<string, unknown> }>;
    error?: { message?: string };
  };

  if (body.features === undefined) {
    throw new Error(`${layer} would not answer ${where}: ${body.error?.message ?? JSON.stringify(body)}`);
  }

  return body.features.map((feature) => feature.attributes);
}

test.describe("the GIS team's open faults in the structures data", () => {
  test.skip(!productionOnly(), "these ask the production GIS services directly, so production's run covers them");

  test('most of Campus Structures still has no building name (#3992)', async ({ request }) => {
    const total = await count(request, STRUCTURES, '1=1');
    const unnamed = await count(request, STRUCTURES, "bldgname IS NULL OR bldgname = ''");

    expect(total, 'Campus Structures answered no rows at all, so this check cannot say anything').toBeGreaterThan(0);
    expect(
      unnamed,
      `Campus Structures now names every one of its ${total} rows. On 29 November 2026 1,021 of 1,987 had no ` +
        `bldgname and no other field carrying a name, which is why #3992 was raised; the viewfinder's fallback to ` +
        `"Building <number>" exists for exactly these. This is the GIS team's fix: close #3992, check whether the ` +
        `fallback is still wanted, and delete this test.`
    ).toBeGreaterThan(0);
  });

  test('the unnamed GARAGE row Y316 is still in Campus Structures (#3434)', async ({ request }) => {
    const found = await rows(request, STRUCTURES, "number = 'Y316'", 'objectid,number,type,bldgname,address');

    expect(
      found,
      `Campus Structures no longer has a row numbered Y316. It was objectid 1379, type GARAGE, with every other ` +
        `field null, which made the garages count one too many. The GIS team has removed or filled it: close ` +
        `#3434 and delete this test.`
    ).toHaveLength(1);

    const row = found[0];

    expect(row.type, `Y316 is no longer typed GARAGE (it is now ${JSON.stringify(row.type)}), so #3434 may be fixed`).toBe(
      'GARAGE'
    );
    expect(
      row.bldgname ?? '',
      `Y316 now has the name ${JSON.stringify(row.bldgname)}. That was the fault in #3434 - a garage row with no ` +
        `name, abbreviation or address. Close #3434 and delete this test.`
    ).toBe('');
  });

  test('the DC / Bush School layer still labels in ArcMap syntax (#1247)', async ({ request }) => {
    const body = (await (await request.get(`${DC_BUSH}?f=json`)).json()) as {
      drawingInfo?: { labelingInfo?: Array<{ labelExpression?: string; labelExpressionInfo?: { expression?: string } }> };
    };
    const labels = body.drawingInfo?.labelingInfo ?? [];

    expect(
      labels.length,
      'the DC / Bush School layer publishes no labels at all, so #1247 cannot be judged here'
    ).toBeGreaterThan(0);

    const arcMap = labels.filter((label) => (label.labelExpression ?? '').includes('CONCAT'));
    const arcade = labels.filter((label) => (label.labelExpressionInfo?.expression ?? '') !== '');

    expect(
      arcMap.length,
      `the DC / Bush School layer no longer publishes an ArcMap "CONCAT NEWLINE CONCAT" label expression. ` +
        `That syntax is from ArcMap's VBScript era, which ArcGIS JS 4.x does not evaluate, so it printed on ` +
        `production as the literal text "F002 CONCAT NEWLINE CONCAT TAMUDC". Close #1247 and delete this test.`
    ).toBeGreaterThan(0);

    expect(
      arcade.length,
      `the DC / Bush School layer now publishes an Arcade expression (labelExpressionInfo), which is what the JS ` +
        `API reads. That is the fix #1247 asked for: check the label on ` +
        `https://aggiemap.tamu.edu/campus/dc-bush-school/map/d, close #1247 and delete this test.`
    ).toBe(0);
  });

  test('the DC / Bush School property still publishes ZIP 00318 (#1464)', async ({ request }) => {
    const found = await rows(request, DC_BUSH, '1=1', 'objectid,number,zip,address,city');

    expect(found.length, 'the DC / Bush School layer answered no features, so its ZIP cannot be read').toBeGreaterThan(0);

    const zips = found.map((row) => String(row.zip ?? ''));

    expect(
      zips,
      `the DC / Bush School ZIP is no longer 00318. 1620 L St NW, Washington, DC is 20036, which is what #1464 ` +
        `asked for, and the satellite-campus popup reads this field as published. It now says ${JSON.stringify(zips)}: ` +
        `if that is 20036, close #1464 and delete this test.`
    ).toContain('00318');
  });

  test('two restrooms still carry a building number that is not theirs (#2529)', async ({ request }) => {
    const found = await rows(
      request,
      RESTROOMS,
      "Name LIKE '%Student Services%' OR Name LIKE '%Rowlett%'",
      'OBJECTID,Name,BldgNum'
    );
    const numbers = Object.fromEntries(found.map((row) => [String(row.Name), String(row.BldgNum ?? '')]));

    expect(
      found.length,
      `the restroom layer no longer has rows for the Student Services Building or Rowlett. #2529 was about their ` +
        `building numbers; if those restrooms are simply gone, say so on the issue rather than closing it blind.`
    ).toBeGreaterThan(0);

    // 0416 is not a building: the Student Services Building is 1546 (SSB). Rowlett's 8701 is likewise not its own.
    expect(
      Object.values(numbers),
      `a restroom's building number has been corrected. #2529 recorded the Student Services Building as 0416, ` +
        `where no building 0416 exists (it is 1546, SSB), and Rowlett as 8701. The layer now says ` +
        `${JSON.stringify(numbers)}. Whichever is right now, update or close #2529 and drop that row from this test.`
    ).toEqual(expect.arrayContaining(['0416', '8701']));
  });
});
