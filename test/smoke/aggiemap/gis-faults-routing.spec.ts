import { APIRequestContext } from '@playwright/test';

import { expect, test } from './fixtures';
import { Connections } from '../../../libs/aggiemap/ngx/common/src/lib/connections';
import { gisHostFor, isDevelopmentUrl, smokeBaseUrl } from './gis-hosts';
import { offeredTravelMode } from '../../../libs/maps/feature/trip-planner/src/lib/services/trip-planner-travel-modes';

/**
 * The GIS team's routing faults, each checked to still be there, so that the day one is fixed this fails and says
 * which issue to close (#2592, #2614, #2845).
 *
 * These are faults in the production routing network's data, not in Aggie Map, so nothing else in the suite notices
 * when they are fixed: a check that tolerates a fault goes on passing after it is gone, and the issue stays open for
 * ever. So each test asserts the fault as its issue records it, asked of the service directly, and when the fault goes
 * its message says what was wrong, that it now looks right, and to close the issue and delete the test.
 *
 * Production only. These are production data faults, and the development network is a separate publish: dev has no
 * entrances layer at all (#2744), so it cannot answer #2845, and a fault fixed there first is not the fix this waits
 * for. A local run reads the production GIS server, so it asks the same questions as production.
 */
test.skip(
  isDevelopmentUrl(smokeBaseUrl()),
  "these are production data faults; dev's routing network is a separate publish and has no entrances layer (#2744)"
);

const CONNECTIONS = Connections(gisHostFor(smokeBaseUrl()));
const ROUTE = `${CONNECTIONS.routingNetworkUrl}/Map/NAServer/Route`;

/** The network's travel modes, as the trip planner asks for them: anonymously, from the route layer. */
async function travelModes(request: APIRequestContext): Promise<Array<{ name: string }>> {
  const body = (await (await request.get(`${ROUTE}?f=json`, { timeout: 30_000 })).json()) as {
    error?: { code?: number; message?: string };
    supportedTravelModes?: Array<{ name: string }>;
  };

  expect(body.error, `the routing network answered ${body.error?.code} ${body.error?.message}`).toBeUndefined();
  expect(body.supportedTravelModes?.length, 'the routing network lists no travel modes').toBeGreaterThan(0);

  return body.supportedTravelModes ?? [];
}

interface Solved {
  /** The network's own error message when it found no route, or undefined when it found one. */
  error?: string;
  /** Miles, when it found a route. */
  miles?: number;
}

/**
 * Solves a trip between two points ([longitude, latitude]) in one of the network's travel modes, sent whole as the
 * network lists it, as the planner sends it. A solve answers 200 with its error inside, so the error is read from the
 * body and returned rather than thrown: for #2845, "no route" is the fault.
 */
async function solve(
  request: APIRequestContext,
  modeName: string,
  from: [number, number],
  to: [number, number]
): Promise<Solved> {
  const mode = (await travelModes(request)).find((candidate) => candidate.name === modeName);

  if (!mode) {
    throw new Error(`the routing network lists no ${modeName} travel mode, so this cannot be asked`);
  }

  const body = (await (
    await request.post(`${ROUTE}/solve`, {
      timeout: 60_000,
      form: {
        f: 'json',
        stops: `${from.join(',')};${to.join(',')}`,
        returnDirections: 'true',
        returnRoutes: 'false',
        directionsLengthUnits: 'esriNAUMiles',
        travelMode: JSON.stringify(mode)
      }
    })
  ).json()) as {
    error?: { message?: string; details?: string[] };
    directions?: Array<{ summary?: { totalLength?: number } }>;
  };

  if (body.error) {
    return { error: [body.error.message, ...(body.error.details ?? [])].join(' ').trim() };
  }

  return { miles: body.directions?.[0]?.summary?.totalLength };
}

test.describe("the GIS team's routing faults, each failing once it is fixed", () => {
  /**
   * #2592: the network publishes no Drive_ADA or Bus_ADA, so the trip planner cannot offer accessible driving
   * (mode 4) or accessible bus (mode 6). On 30 November 2026 production listed five modes: Bike, Bus, Drive, Walk and
   * Walk_ADA. The network it replaced listed nine, these two among them.
   *
   * Either sign of the fix fails this: a mode the planner would now offer for 4 or 6, or an accessible driving or bus
   * mode under any spelling (the old network wrote "Bus ADA"), which the planner might not match by name and someone
   * then has to look at.
   */
  test('the routing network still has no accessible driving or bus mode (#2592)', async ({ request }) => {
    const modes = await travelModes(request);
    const names = modes.map((mode) => mode.name);
    const accessible = names.filter((name) => /^(drive|bus)[\s_-]*ada$/i.test(name));
    const offered = [4, 6].filter((mode) => offeredTravelMode(modes, mode));

    expect(
      { accessible, offered },
      [
        `#2592 looks fixed: the routing network now lists ${names.join(', ')}.`,
        'When #2592 was filed it had no Drive_ADA or Bus_ADA, so the trip planner could not offer accessible driving',
        '(mode 4) or accessible bus (mode 6).',
        offered.length
          ? `The planner would now offer mode ${offered.join(' and ')}.`
          : `The planner offers neither yet: it looks for Drive_ADA and Bus_ADA by name, and the network now has ${accessible.join(' and ')}.`,
        'Check both solve a route, and add 4 and 6 to OFFERED_ON_DEVELOPMENT_NETWORK in directions.spec.ts, which fails',
        'on the same change. Then close #2592 and delete this test.'
      ].join(' ')
    ).toEqual({ accessible: [], offered: [] });
  });

  /**
   * #2614: a bus trip of about 0.6 miles, from beside the Reed Arena stop to the Memorial Student Center, is routed
   * round a one-way loop of 6.61 miles (26.4 minutes; walking is 0.72). The same two points the other way are 1.58
   * miles. On 30 November 2026 production still answered 6.61 miles.
   *
   * Anything under 3 miles is a different route, and the likely fix: the loop is the whole fault this sees. A solve that
   * fails says nothing either way, so it fails as a failed solve, not as a fix.
   */
  test('the Bus trip from beside Reed Arena to the MSC still goes round a 6-mile loop (#2614)', async ({ request }) => {
    const reedArena: [number, number] = [-96.3483, 30.60725];
    const msc: [number, number] = [-96.34313, 30.61403];
    const bus = await solve(request, 'Bus', reedArena, msc);

    expect(
      bus.error,
      `the Bus solve from beside Reed Arena to the MSC failed, so whether #2614 is fixed is unknown: ${bus.error}`
    ).toBeUndefined();
    expect(
      bus.miles,
      [
        `#2614 looks fixed: a Bus trip from beside Reed Arena to the MSC is now ${bus.miles?.toFixed(2)} miles.`,
        'When #2614 was filed it was 6.61 miles, round a one-way loop, for a trip walking does in 0.72.',
        'Open /map/d/trip?mode=5&stops=30.60725,-96.34830@30.61403,-96.34313 and check the directions ride a bus rather',
        'than changing route every few metres (the issue counted 22 changes in 600 m). Then close #2614 and delete this test.'
      ].join(' ')
    ).toBeGreaterThan(3);
  });

  /**
   * #2845: the Memorial Student Center's entrance FID 111 (`Routing_Class` 3) locates onto a piece of the network
   * that goes nowhere, so no route leaves it in any mode. On 30 November 2026, Walk from it to door 110, a routable MSC
   * door 80 m away, answered "No route ... No solution found", while door 110 to door 136 routed (0.096 miles).
   *
   * The door is read from the entrances layer each time rather than written down, because moving it is one of the
   * fixes the issue offers. The control proves the network routes at the MSC at all, so a network that is down is not
   * read as the fault, or as its fix.
   */
  test('no route leaves the MSC entrance FID 111 (#2845)', async ({ request }) => {
    const query = await request.get(`${CONNECTIONS.accessibleUrl}/query`, {
      timeout: 30_000,
      params: {
        f: 'json',
        where: "BldgNumber = '0454'",
        outFields: '*',
        outSR: '4326',
        returnGeometry: 'true'
      }
    });
    const doors = (
      (await query.json()) as {
        features?: Array<{ attributes: Record<string, unknown>; geometry: { x: number; y: number } }>;
      }
    ).features;
    expect(
      doors?.length,
      `the entrances layer returned no MSC doors (BldgNumber 0454) from ${CONNECTIONS.accessibleUrl}`
    ).toBeGreaterThan(0);

    const door = (fid: number) => doors?.find((feature) => feature.attributes['GIS.FCOR.Bldg_Entrance.FID'] === fid);
    const at = (fid: number): [number, number] => {
      const found = door(fid);
      if (!found) {
        throw new Error(`MSC door ${fid} is no longer in the entrances layer, so the control for #2845 needs another door`);
      }
      return [found.geometry.x, found.geometry.y];
    };

    const door111 = door(111);
    expect(
      door111,
      [
        '#2845 may be fixed: the MSC entrance FID 111, which located onto a dead piece of the routing network, is no',
        'longer in the entrances layer. Check a walking trip from Eller to the Memorial Student Center, both chosen from',
        'search, finds a route (directions.spec.ts, the #2843 case). Then close #2845 and delete this test.'
      ].join(' ')
    ).toBeDefined();

    const control = await solve(request, 'Walk', at(110), at(136));
    expect(
      control.error,
      `Walk between MSC doors 110 and 136 found no route, so the network is not routing at the MSC and #2845 cannot be checked: ${control.error}`
    ).toBeUndefined();

    const from111 = await solve(request, 'Walk', at(111), at(110));
    expect(
      from111.error,
      [
        `#2845 looks fixed: Walk from the MSC entrance FID 111 to door 110 now finds a route of ${from111.miles?.toFixed(3)} miles.`,
        'When #2845 was filed, door 111 located onto a piece of the network that goes nowhere, so no route left it in',
        'any mode and every trip to the MSC from the north failed. Check a walking trip from Eller to the Memorial Student',
        'Center, both chosen from search, finds a route (directions.spec.ts, the #2843 case). Then close #2845 and delete',
        'this test.'
      ].join(' ')
    ).toBeDefined();
    expect(
      from111.error,
      `Walk from the MSC entrance FID 111 still finds no route, but now fails differently from #2845's "No route", so look again before closing or keeping #2845`
    ).toMatch(/No route/i);
  });
});
