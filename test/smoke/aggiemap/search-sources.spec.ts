import { Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// connections.ts has no imports, so it loads without the Angular dependency graph (see services.spec.ts). The same
// holds for field-names.ts, which is the application's own resolver rather than a second copy of it (#4158).
import { Connections } from '../../../libs/aggiemap/ngx/common/src/lib/connections';
import { featureCountAnswer, featureCountParams } from '../../../libs/common/utils/database/src/lib/feature-count';
import { resolveFieldName, resolveFieldNameList } from '../../../libs/common/utils/database/src/lib/field-names';
import {
  DEVELOPMENT_VENDOR_PARKING_FIELDS,
  PRODUCTION_VENDOR_PARKING_FIELDS
} from '../../../libs/common/utils/database/src/lib/vendor-parking-fields.fixture';
import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { developmentSectionsVisible } from './development-only';
import { gisHostFor, smokeBaseUrl } from './gis-hosts';
import { MANIFEST_PATH, MapManifest } from './global-setup';
import { waitForMapReady } from './map-probe';

/**
 * Every search source the main map defines is exercised, each by the route a visitor uses to reach it
 * (#1138).
 *
 * The main map searches several sources at once, so one source can die while the others keep
 * returning results and search still looks healthy. The bike racks source did exactly that on
 * production (#1122), and so did night parking (#1162); nothing noticed either.
 *
 * Sources are reached three ways, so a row says which:
 *
 * - `typed`: typed into the search box. The term must be answered by that source, under that
 *   source's heading, and choosing the result must open its details.
 * - `deep-link`: a URL parameter such as `?bldg=` opens a feature through that source.
 * - `service`: used only by the Directions tab. Planning a route to reach it is out of scope here, so
 *   the source's own query is run against its layer directly. The layer must be the one the row
 *   expects, must have every field the source's query, where clause and display use (read from
 *   `search-sources.ts`, so they cannot drift), and must answer the source's own query with features.
 *   Asking only whether the service answered missed a query asking for renamed fields (#1166) and, on
 *   dev, a bike racks address that is a bike lanes layer (#1122).
 *
 * `not-on-main-map` records a source the main map defines but never uses, so the guard below still
 * knows it was considered.
 *
 * A source known to fail in an environment is listed in environments.json under
 * `allowedSearchSourceFailures`, tied to its issue. Its check still runs, and the result is recorded
 * as an annotation rather than failing the run, including when it starts passing again.
 *
 * Add a source by adding a row. The guard fails if `search-sources.ts` gains a source with none.
 */

type SourceCase = (
  | {
      kind: 'typed';
      /** The heading the results list shows for this source. */
      category: string;
      term: string;
      /** The result as displayed. The list title-cases it, so the comparison ignores case. */
      result: string;
      popupShows: RegExp;
      /**
       * The query the details' share link must end with. When set, the link is also opened, and must
       * reopen the same feature.
       */
      shareQuery?: string;
    }
  | { kind: 'deep-link'; query: string; popupShows: RegExp }
  | {
      kind: 'service';
      url: string;
      usedBy: string;
      /** The layer's name, so an address that now points at another layer fails. */
      layerName: RegExp;
    }
  | { kind: 'not-on-main-map'; usedBy: string }
) & {
  /**
   * The issue keeping this source off production. A production build leaves it out of the bundle
   * (`development-only-sources.ts`), so its case runs only where development-only work is shown.
   */
  developmentOnly?: string;
};

const BASE_URL = smokeBaseUrl();

/** Whether this environment shows development-only work, from `environments.json`. */
const DEVELOPMENT_ONLY_SHOWN = developmentSectionsVisible();

/** The app picks its GIS host from its own hostname, as services.spec.ts mirrors. */
const GIS_HOST = gisHostFor(BASE_URL);
const connections = Connections(GIS_HOST);

/**
 * One row per source in `libs/aggiemap/ngx/common/src/lib/search-sources/search-sources.ts`, keyed by
 * its `source` id. Terms were chosen against the production services on 30 September.
 */
/**
 * Blinn, the bus stop opened by `?busstop=`, by its id in this environment's bus service, which global setup asks the
 * service for: the ids are not the same on every environment (#2636). `not-found` makes the test fail saying so.
 */
const BUS_STOP = (JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as MapManifest).busStop ?? 'not-found';

const SOURCE_CASES: Record<string, SourceCase> = {
  building: {
    kind: 'typed',
    category: 'Building',
    term: 'Sterling C. Evans',
    result: 'Sterling C. Evans Library (0468)',
    popupShows: /Sterling C\. Evans Library/
  },
  'parking-garage': {
    kind: 'typed',
    category: 'Parking Garage',
    // Facilities' name, not Transportation's. The garages moved to Campus Structures in #3425 and are named
    // there with "Parking" in the middle, so the old "Central Campus Garage" matches nothing. The term is the
    // fragment a visitor types rather than a whole name, which is how this search is actually used and what
    // keeps this case from breaking on the next rename.
    term: 'Central Campus',
    result: 'Central Campus Parking Garage',
    popupShows: /Central Campus Parking Garage/,
    // Garages are not in the parking lots layer, so a `?lot=` link could not find one (#1163). The code is
    // unchanged by #3425: `bldgabbrev` carries what the retired layer's `Name` did, which is what keeps a
    // link made before that change working.
    shareQuery: '?garage=CCG'
  },
  'parking-lot': {
    kind: 'typed',
    category: 'Parking Lot',
    term: 'Lot 100b',
    result: 'Lot 100b',
    popupShows: /Lot 100b/i
  },
  'points-of-interest': {
    kind: 'typed',
    category: 'Points of Interest',
    term: 'Bonfire Memorial',
    result: 'Bonfire Memorial',
    popupShows: /Bonfire Memorial/
  },
  // Nature Rx reads production's own service on every environment (#2630), so its ids are the same everywhere. The site
  // calls it Nature Spaces, and its popup names the space, since #3223 (#3368). Checked on production too since #4174
  // took its development-only gate off; it was skipped there, as `developmentOnly`, from #2673.
  'nature-rx': {
    kind: 'typed',
    category: 'Nature Spaces',
    term: 'Hensel',
    result: 'Hensel Park',
    popupShows: /Hensel Park/,
    shareQuery: '?naturerx=4'
  },
  'nature-rx-exact': { kind: 'deep-link', query: '?naturerx=4', popupShows: /Hensel Park/ },
  'building-exact': { kind: 'deep-link', query: '?bldg=0468', popupShows: /Sterling C\. Evans Library/ },
  'building-exact-abbr': { kind: 'deep-link', query: '?BldgAbbrv=WCBA', popupShows: /Wehner Building/ },
  'points-of-interest-exact': { kind: 'deep-link', query: '?poi=1', popupShows: /Bonfire Memorial/ },
  'bus-stops-exact': { kind: 'deep-link', query: `?busstop=${BUS_STOP}`, popupShows: /Blinn/ },
  // BuildingDepartmentListComponent searches this source, but no template uses that component.
  'university-departments-exact': {
    kind: 'not-on-main-map',
    usedBy: 'BuildingDepartmentListComponent, which no template includes'
  },
  'all-parking': {
    kind: 'service',
    url: connections.tsParkingLotsUrl,
    usedBy: 'Directions, drive mode',
    layerName: /^Parking Lots$/
  },
  'visitor-parking': {
    kind: 'service',
    url: connections.tsParkingLotsUrl,
    usedBy: 'Directions, drive mode',
    layerName: /^Parking Lots$/
  },
  'night-parking': {
    kind: 'service',
    url: connections.nightParkingUrl,
    usedBy: 'Directions, drive mode',
    // The same 91 lots under two titles: development calls the layer "Night Privileges 5:00pm - 6:00am" and
    // production "Night & Weekend Lots" (#4205). Nothing displays either - the source carries its own name - so
    // this accepts both rather than pinning one and failing on the other server.
    layerName: /^(Night Privileges|Night & Weekend Lots)/
  },
  'bike-racks': {
    kind: 'service',
    url: connections.bikeRacksUrl,
    usedBy: 'Directions, bike mode',
    layerName: /bike rack/i
  },
  'university-departments': {
    kind: 'not-on-main-map',
    usedBy: 'the football, move-in, ring day and effluent apps define their own copy'
  },
  'one-parking': {
    kind: 'not-on-main-map',
    usedBy: 'the football, move-in, ring day and operations apps define their own copy'
  }
};

/** `search-sources.ts` as text: it imports Angular, so it cannot be loaded here. */
const SEARCH_SOURCES_TEXT = fs.readFileSync(
  path.join(
    __dirname,
    '..',
    '..',
    '..',
    'libs',
    'aggiemap',
    'ngx',
    'common',
    'src',
    'lib',
    'search-sources',
    'search-sources.ts'
  ),
  'utf8'
);

/** The sources `search-sources.ts` defines. */
function definedSources(): string[] {
  // Top-level entries are indented six spaces; an `altLookup` names a source at eight, and is not a new one.
  return [...SEARCH_SOURCES_TEXT.matchAll(/^ {6}source: '([a-z-]+)',$/gm)].map((match) => match[1]);
}

/**
 * The trip planner's parking service as text. It replaces a source's where clause with its own
 * `sqlColumns` when it plans a drive, so those columns are what the source is really queried on.
 */
const TRIP_PLANNER_PARKING_TEXT = fs.readFileSync(
  path.join(
    __dirname,
    '..',
    '..',
    '..',
    'libs',
    'maps',
    'feature',
    'trip-planner',
    'src',
    'lib',
    'services',
    'transportation',
    'drive',
    'parking.service.ts'
  ),
  'utf8'
);

/**
 * Matches one `{ searchSource: '<source>', sqlColumns: [...] }` entry in the trip planner's parking service.
 *
 * Comments are allowed between the two keys: #3684 put a twelve-line comment there explaining which field
 * replaced the retired `TS_GIS.dbo.LOTS.Visitor_Lot`, and a `\s*` between them read that entry as no columns
 * at all (#3723). A check that silently reads nothing is worse than one that fails, which is why
 * `everyTripPlannerEntryIsRead` below counts the entries rather than trusting this.
 *
 * A comment runs to its line's end, newline included, so two comments on one line cannot be read two ways, which
 * backtracked exponentially on a long run of them (CodeQL js/redos, #3776).
 */
const TRIP_PLANNER_ENTRY = /searchSource: '([a-z-]+)',(?:\s|\/\/[^\n]*\n)*sqlColumns: \[([^\]]*)\]/g;

/**
 * The columns the trip planner queries a source on. A stale column there hid for years because nothing read
 * it (#1169).
 */
function tripPlannerColumns(source: string): string[] {
  return [...TRIP_PLANNER_PARKING_TEXT.matchAll(TRIP_PLANNER_ENTRY)]
    .filter((match) => match[1] === source)
    .flatMap((match) => [...match[2].matchAll(/'([^']+)'/g)].map((column) => column[1]));
}

/**
 * Every `searchSource:` in the parking service, whether or not the entry parser finds it. The two must agree:
 * an entry the parser misses is checked against nothing, which is how #3723 passed CI on every pull request.
 */
function everyTripPlannerEntryIsRead(): { declared: number; read: number } {
  return {
    declared: [...TRIP_PLANNER_PARKING_TEXT.matchAll(/^ *searchSource: '[a-z-]+',$/gm)].length,
    read: [...TRIP_PLANNER_PARKING_TEXT.matchAll(TRIP_PLANNER_ENTRY)].length
  };
}

interface SourceQuery {
  /** What the source asks for, as it sends it; `*` when it does not narrow the fields. */
  outFields: string[];
  /** Every field the source's query, where clause, display template and trip planner queries name. */
  fieldsUsed: string[];
  /** How many features the source asks for, as it sends it: a number, or `*` for all. */
  resultRecordCount: string;
  /** The SQL every query for this source is ANDed with, if it has one. */
  fixedWhere?: string;
}

/**
 * A source's query, read from its entry in `search-sources.ts`: its `outFields`, the keys of its
 * `where` clause (not `scoringWhere`), and the fields its `displayTemplate` shows, plus the columns
 * the trip planner queries it on.
 */
function sourceQuery(source: string): SourceQuery {
  const start = SEARCH_SOURCES_TEXT.search(new RegExp(`^ {6}source: '${source}',$`, 'm'));

  if (start === -1) {
    throw new Error(`${source} was not found in search-sources.ts`);
  }

  // The entry runs until the next top-level key (`    NIGHT_PARKING: {`) or the end of the map.
  const rest = SEARCH_SOURCES_TEXT.slice(start);
  const end = rest.search(/\n {4}[A-Z_]+: \{|\n {2}\};/);
  const entry = end === -1 ? rest : rest.slice(0, end);

  const outFields = (entry.match(/outFields: [`'"]([^`'"]*)[`'"]/)?.[1] ?? '*')
    .split(',')
    .map((field) => field.trim())
    .filter((field) => field.length > 0);

  const whereKeys = [...(entry.match(/\bwhere: \{[^}]*?keys: \[([^\]]*)\]/)?.[1].matchAll(/'([^']+)'/g) ?? [])]
    .map((match) => match[1])
    // `keys: ['1']` with `=` is the "every feature" clause, not a field.
    .filter((key) => key !== '1');

  const displayFields = [...(entry.match(/displayTemplate: '([^']*)'/)?.[1].matchAll(/\{attributes\.([^}]+)\}/g) ?? [])].map(
    (match) => match[1]
  );

  // `commonQueryParams` asks for 5 unless the entry overrides it. A named constant is read from its own
  // declaration, so a source that asks for a category's whole size says so here too (#3433).
  const countText = entry.match(/resultRecordCount: '?([A-Za-z0-9_]+|\*)'?/)?.[1] ?? '5';
  const resultRecordCount = /^[0-9]+$|^\*$/.test(countText)
    ? countText
    : (SEARCH_SOURCES_TEXT.match(new RegExp(`^const ${countText} = ([0-9]+);$`, 'm'))?.[1] ?? countText);

  // `fixedWhere: GARAGE_STRUCTURES` names a constant; read its value so a query here is the one the
  // application sends.
  const fixedWhereText = entry.match(/fixedWhere: (?:'([^']*)'|([A-Za-z0-9_]+))/);
  const fixedWhere =
    fixedWhereText?.[1] ??
    (fixedWhereText?.[2]
      ? SEARCH_SOURCES_TEXT.match(new RegExp(`^const ${fixedWhereText[2]} = "([^"]*)";$`, 'm'))?.[1]
      : undefined);

  return {
    outFields,
    resultRecordCount,
    fixedWhere,
    fieldsUsed: [
      ...new Set([
        ...outFields.filter((field) => field !== '*'),
        ...whereKeys,
        ...displayFields,
        ...tripPlannerColumns(source)
      ])
    ]
  };
}

interface EnvironmentSettings {
  baseUrl: string;
  allowedSearchSourceFailures?: Record<string, string>;
}

/** Sources known to fail in this environment, each tied to an issue, from environments.json. */
function allowedFailures(): Record<string, string> {
  const environments: Record<string, EnvironmentSettings> = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'environments.json'), 'utf8')
  );
  const match = Object.values(environments).find((env) => env.baseUrl.replace(/\/$/, '') === BASE_URL);

  return match?.allowedSearchSourceFailures ?? {};
}

const ALLOWED = allowedFailures();

const POPUP = 'tamu-gisc-feature-popup .popup';

/** Opens the main map and waits until its layers have loaded, so a query is not racing the map. */
async function openMainMap(page: Page, query = ''): Promise<void> {
  await blockAnalytics(page);
  await page.goto(`/map${query}`);

  await waitForMapReady(page, `the main map never finished loading`);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Runs a source's check. A source known to fail here has its result recorded as an annotation instead
 * of failing the run, so a known failure stays visible, and so does its recovery.
 */
async function checkOrRecordKnown(source: string, known: string | undefined, check: () => Promise<void>): Promise<void> {
  if (!known) {
    await check();
    return;
  }

  try {
    await check();
    test.info().annotations.push({
      type: 'known failure now passing',
      description: `${source} passes again; remove it from allowedSearchSourceFailures (${known})`
    });
  } catch (error) {
    test.info().annotations.push({
      type: 'known failure',
      description: `${source}: ${(error as Error).message.split('\n')[0]} (${known})`
    });
  }
}

/** A layer field matches a name the source uses exactly, or as the last part of a joined layer's qualified name. */
function hasField(layerFields: string[], field: string): boolean {
  return layerFields.some((name) => name === field || name.endsWith(`.${field}`));
}

async function getJson(
  request: import('@playwright/test').APIRequestContext,
  url: string,
  params: Record<string, string>
): Promise<{ body?: Record<string, unknown>; problem?: string }> {
  let response;

  try {
    response = await request.get(url, { params: { ...params, f: 'json' }, timeout: 30_000, failOnStatusCode: false });
  } catch (error) {
    return { problem: `request failed: ${(error as Error).message.split('\n')[0]}` };
  }

  let body: Record<string, unknown> & { error?: { code?: number; message?: string } };

  try {
    body = await response.json();
  } catch {
    return { problem: `HTTP ${response.status()}, not JSON` };
  }

  if (body.error) {
    return { problem: `${body.error.code ?? 'error'} ${body.error.message ?? ''}`.trim() };
  }

  return { body };
}

/**
 * Everything wrong with a Directions-only source's layer: the wrong layer, a field the source uses that
 * the layer lacks, or the source's own query failing or finding nothing. Empty when all is well.
 */
async function sourceProblems(
  request: import('@playwright/test').APIRequestContext,
  source: string,
  url: string,
  layerName: RegExp
): Promise<string[]> {
  const layer = await getJson(request, url, {});

  if (layer.problem) {
    return [`the layer answered "${layer.problem}"`];
  }

  const problems: string[] = [];
  const name = String(layer.body?.['name'] ?? '');
  const layerFields = ((layer.body?.['fields'] as { name: string }[] | undefined) ?? []).map((field) => field.name);
  const { outFields, fieldsUsed, resultRecordCount } = sourceQuery(source);

  if (!layerName.test(name)) {
    problems.push(`the layer is "${name}", not one matching ${layerName}`);
  }

  // Named as the application names them: since #4143 `SearchService` resolves a source's joined field names against
  // the fields the layer it is querying publishes, because the two servers name one differently - production
  // `GIS.TS.Lot_Use.Night_Lot`, development `TS.Lot_Use.Night_Lot`. Sending the configured names instead asked
  // development a question the application never asks, and got a 400 for it (#4158). The same resolver the
  // application uses, so the check cannot drift from it; a production name sent to production is unchanged.
  const sent = (field: string) => resolveFieldName(layerFields, field);
  const missing = fieldsUsed.filter((field) => !hasField(layerFields, sent(field)));

  if (missing.length > 0) {
    problems.push(
      `the layer has no field ${missing
        .map((field) => (sent(field) === field ? `"${field}"` : `"${field}" (resolved to "${sent(field)}")`))
        .join(', ')}`
    );
  }

  const query = await getJson(request, `${url}/query`, {
    where: '1=1',
    outFields: resolveFieldNameList(outFields.join(','), layerFields),
    returnGeometry: 'false',
    // As the source sends it: some layers refuse a count they cannot page, and the app never sends one.
    resultRecordCount
  });

  if (query.problem) {
    problems.push(`its own query answered "${query.problem}"`);
  } else if (((query.body?.['features'] as unknown[] | undefined) ?? []).length === 0) {
    problems.push('its own query found no features');
  }

  return problems;
}

test.describe('search sources on the main map', () => {
  test('every Directions-only source has a query that can be read from search-sources.ts', () => {
    // Guards the parsing the service rows depend on: an entry that cannot be found, or a query that
    // reads as no fields, would otherwise be checked against nothing.
    for (const [source, sourceCase] of Object.entries(SOURCE_CASES)) {
      if (sourceCase.kind === 'service') {
        expect(sourceQuery(source).outFields.length, `${source}: no outFields were read`).toBeGreaterThan(0);
      }
    }

    expect(
      sourceQuery('all-parking').fieldsUsed,
      'all-parking should read its four outFields and display field'
    ).toHaveLength(5);
    expect(sourceQuery('night-parking').fieldsUsed, 'night-parking should read its where key').toContain('Night_Lot');

    // The names the service rows send are the application's resolved ones, not the configured ones (#4158). Asserted
    // against both servers' field lists, so a check that went back to sending the configured names fails here rather
    // than only on the one environment that rejects them. Vendor Parking's captured lists are used because they carry
    // both of night-parking's joined fields under each server's spelling.
    const nightParkingOutFields = sourceQuery('night-parking').outFields.join(',');

    expect(
      resolveFieldNameList(nightParkingOutFields, DEVELOPMENT_VENDOR_PARKING_FIELDS),
      "night-parking's query should be sent in the development server's names"
    ).toBe('TS.ParkingLots.LotName,TS.Lot_Use.Night_Lot');
    expect(
      resolveFieldNameList(nightParkingOutFields, PRODUCTION_VENDOR_PARKING_FIELDS),
      "night-parking's query should be sent in the production server's names"
    ).toBe('GIS.TS.ParkingLots.LotName,GIS.TS.Lot_Use.Night_Lot');
    expect(sourceQuery('bike-racks').fieldsUsed, 'bike-racks should read its display field').toEqual(['Type']);
    expect(tripPlannerColumns('night-parking'), "night-parking should read the trip planner's column").toEqual([
      'Night_Lot'
    ]);
    // Every entry the service declares must be one the parser finds. Without this, a formatting change in
    // the service makes an entry unreadable and its check passes against nothing (#3723).
    const entries = everyTripPlannerEntryIsRead();
    expect(entries.read, `the parking service declares ${entries.declared} searchSource entries, read ${entries.read}`).toBe(
      entries.declared
    );

    // Two columns, both LotType, because the clause is `LotType = 'GARAGE VISITOR' OR LotType = 'SURFACE VISITOR'`
    // (#1169). Asserted by content rather than by count: the count is a property of the OR, and asserting it
    // is what broke when the clause changed.
    expect(tripPlannerColumns('visitor-parking'), "visitor-parking should read the trip planner's column").toContain(
      'GIS.TS.ParkingLots.LotType'
    );
  });

  // #4205: Night Parking read layer 6 of the combined `AVPVisBSUBVenNWRetNSCMed`, a service the GIS team no
  // longer maintain - they republished it only so this search would keep working, and asked us to move off it.
  // On production on 15 December 2026 it answered 4 of 10 reads and refused 6 with `Failed to execute query.`,
  // so the search silently returned nothing to most visitors who asked for night parking.
  //
  // This is asserted against the configuration rather than by sampling the service, and the reason is measured.
  // The refusals come in windows lasting hours, not on a cycle within one sample: the same layer refused 6 of 10
  // and 7 of 10 that morning, then answered 10 of 10 on a retry minutes later and 20 of 20 an hour after that.
  // A sampling check therefore passes against the broken service whenever it is asked in a good window, which is
  // worse than no check - it reads as proof. The live checks above still exercise the layer this source reads.
  test('night-parking reads a service the GIS team maintain (#4205)', () => {
    expect(
      connections.nightParkingUrl,
      'Night Parking must read NightWeekendParking, which holds the same 91 lots and answered every read'
    ).toContain('/NightWeekendParking/');

    expect(
      connections.nightParkingUrl,
      'AVPVisBSUBVenNWRetNSCMed is unmaintained and refuses queries for hours at a time (#4205)'
    ).not.toContain('AVPVisBSUBVenNWRetNSCMed');
  });

  test('every source in search-sources.ts has a case', () => {
    const defined = definedSources();

    // Guards the parsing: if it stops finding sources, the comparison below would pass on nothing.
    expect(defined.length, 'no sources were read from search-sources.ts').toBeGreaterThan(10);
    expect(
      defined.filter((source) => !(source in SOURCE_CASES)),
      'sources with no case here'
    ).toEqual([]);
    expect(
      Object.keys(SOURCE_CASES).filter((source) => !defined.includes(source)),
      'cases for sources that no longer exist'
    ).toEqual([]);
  });

  test('parking-garage: the search asks for more garages than the service holds (#3433)', async ({ request }) => {
    // Typing "garage" used to return five of them and no more: `searchQueryParams` asks every ArcGIS search for five
    // rows, so the rest were never fetched and no amount of scrolling could reach them. The fix is a count that covers
    // the whole category, which is only safe while the category stays smaller than the count - so this asks the
    // service, rather than trusting a number measured once.
    const { resultRecordCount, fixedWhere } = sourceQuery('parking-garage');

    expect(fixedWhere, 'the garage search no longer narrows Campus Structures to garages').toBeTruthy();
    expect(resultRecordCount, 'the garage search asks for all rows, which its layer has 1,987 of').not.toBe('*');

    const limit = Number(resultRecordCount);
    expect(Number.isFinite(limit), `resultRecordCount read as "${resultRecordCount}"`).toBe(true);

    // Counted by ids, not `returnCountOnly`, which some services answer with a wrong 0 (#4147).
    const url = new URL(
      `${connections.buildingsUrl}/query?${new URLSearchParams(featureCountParams(fixedWhere as string))}`
    );

    const response = await request.get(url.toString());
    expect(response.ok(), `${url.toString()} answered ${response.status()}`).toBe(true);

    const body = featureCountAnswer(await response.json()) as { count?: number; error?: { message?: string } };
    expect(body.error?.message, `the garage count query failed: ${body.error?.message}`).toBeUndefined();
    expect(typeof body.count, 'the service did not answer with a count').toBe('number');

    // Eleven on 24 November 2026. The margin is the point: a count that merely fits today starts truncating
    // silently the first time a garage is built, which is the failure this replaces.
    expect(
      body.count,
      `Campus Structures holds ${body.count} garages and the search asks for ${limit}; raise it`
    ).toBeLessThan(limit);
  });

  for (const [source, sourceCase] of Object.entries(SOURCE_CASES)) {
    const known = ALLOWED[source];

    if (sourceCase.developmentOnly && !DEVELOPMENT_ONLY_SHOWN) {
      test(`${source}: not offered here`, () => {
        test.skip(true, `development-only (${sourceCase.developmentOnly}): a production build leaves it out`);
      });
      continue;
    }

    if (sourceCase.kind === 'typed') {
      const { category, term, result, popupShows, shareQuery } = sourceCase;

      test(`${source}: typing "${term}" finds "${result}" under ${category} and shows its data`, async ({ page }) => {
        await openMainMap(page);

        await checkOrRecordKnown(source, known, async () => {
          const input = page.getByPlaceholder('Find Building or Parking');
          await input.click();
          await input.pressSequentially(term, { delay: 80 });

          // Within this source's heading, so a match from another source does not count.
          const section = page.locator('.search-results-container .result-category', {
            has: page.locator('.category-name', { hasText: new RegExp(`^\\s*${escapeRegExp(category)}\\s*$`) })
          });
          const option = section.getByRole('option', { name: new RegExp(`^${escapeRegExp(result)}$`, 'i') });

          await expect(option, `searching "${term}" did not list "${result}" under ${category}`).toBeVisible({
            timeout: 20_000
          });

          await option.click();

          const popup = page.locator(POPUP);
          await expect(popup, `choosing "${result}" did not open its details`).not.toHaveClass(/hidden/, {
            timeout: 15_000
          });
          await expect(popup, `the details for "${result}" did not show its data`).toContainText(popupShows);

          if (shareQuery) {
            // The copy field is a button named "Click to copy to clipboard." whose text is the link it copies.
            const shareLink = popup.getByRole('button').filter({ hasText: new RegExp(`${escapeRegExp(shareQuery)}$`) });
            await expect(shareLink, `the details for "${result}" do not share ${shareQuery}`).toBeVisible();

            await openMainMap(page, shareQuery);
            const reopened = page.locator(POPUP);
            await expect(reopened, `/map${shareQuery} did not reopen "${result}"`).not.toHaveClass(/hidden/, {
              timeout: 30_000
            });
            await expect(reopened, `/map${shareQuery} did not show "${result}"'s data`).toContainText(popupShows, {
              timeout: 15_000
            });
          }
        });
      });
    } else if (sourceCase.kind === 'deep-link') {
      const { query, popupShows } = sourceCase;

      test(`${source}: /map${query} opens its details`, async ({ page }) => {
        await openMainMap(page, query);

        await checkOrRecordKnown(source, known, async () => {
          const popup = page.locator(POPUP);
          await expect(popup, `/map${query} did not open any details`).not.toHaveClass(/hidden/, { timeout: 30_000 });
          await expect(popup, `/map${query} did not show the expected data`).toContainText(popupShows, { timeout: 15_000 });
        });
      });
    } else if (sourceCase.kind === 'service') {
      const { url, usedBy, layerName } = sourceCase;

      test(`${source}: its layer answers its own query (used by ${usedBy})`, async ({ request }) => {
        await checkOrRecordKnown(source, known, async () => {
          const problems = await sourceProblems(request, source, url, layerName);

          expect(problems, `${source} (${url}): ${problems.join('; ')}`).toEqual([]);
        });
      });
    } else {
      test(`${source}: not used on the main map`, () => {
        test.skip(true, `defined in search-sources.ts but not used on the main map; ${sourceCase.usedBy}`);
      });
    }
  }
});
