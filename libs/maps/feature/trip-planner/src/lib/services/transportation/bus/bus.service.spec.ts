import { TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Observable, firstValueFrom } from 'rxjs';

import { Angulartics2 } from 'angulartics2';

import { EsriMapService, EsriModuleProviderService } from '@tamu-gisc/maps/esri';

import { BUS_ROUTES_URL, BusService, routeServesStop, routeStopFields, stopRouteCodes } from './bus.service';

const VIEW = 'https://gis.dev.tamu.edu/arcgis/rest/services/Hosted/Bus_Routes_view/FeatureServer';

/**
 * Route 47 as production's `Hosted/Bus_Routes_view` answered on 8 November 2026, its stops only. The service returns the
 * fields in no particular order, as here, and production's view has a `stop32` that development's does not.
 */
const ROUTE_47 = {
  stop30: '30. Lot 71',
  routenum: '47',
  stop10: '10. Equine Center - Outbound',
  stop2: '2. Fish Pond - South',
  stop32: '32. Wehner - Inbound',
  stop1: '1. MSC',
  stop31: '31. Vet School - Inbound',
  stop9: '9. Turf Lab - Outbound',
  stop11: null,
  routename: 'RELLIS'
};

/**
 * The bus map reads Transportation's hosted view, whose field names are lower case (#2636). It used to read
 * `TS/Bus_Routes` on the development server, pinned there on every environment, with mixed-case names that the view
 * answers with an error: "Field name 'RouteNum' does not exist".
 */
describe('BusService', () => {
  let http: HttpTestingController;

  function create(url?: string): BusService {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ...(url ? [{ provide: BUS_ROUTES_URL, useValue: url }] : []),
        // The map never loads here, so the service draws nothing and only its queries are exercised.
        { provide: EsriMapService, useValue: { store: new Promise(() => undefined) } },
        { provide: EsriModuleProviderService, useValue: {} },
        { provide: Location, useValue: {} },
        { provide: Angulartics2, useValue: { eventTrack: { next: vi.fn() } } }
      ]
    });
    http = TestBed.inject(HttpTestingController);

    return TestBed.inject(BusService);
  }

  afterEach(() => http.verify());

  it("reads the routes from the environment's own view, by its lower-case field names", async () => {
    const routes = firstValueFrom(create(VIEW).getRoutes());

    const query = http.expectOne((request) => request.url.startsWith(`${VIEW}/1/query?`));
    expect(new URL(query.request.url).searchParams.get('outFields')).toBe('routenum,routename,campus');
    query.flush({
      features: [
        { attributes: { campus: 'Off', routename: 'Reveille', routenum: '12' } },
        { attributes: { campus: 'On', routename: 'Bonfire', routenum: '01' } }
      ]
    });
    http.expectOne(`${VIEW}/1?f=json`).flush({
      drawingInfo: {
        renderer: {
          uniqueValueInfos: [
            { value: '01', symbol: { color: [214, 68, 39, 255] } },
            { value: '12', symbol: { color: [44, 95, 165, 255] } }
          ]
        }
      }
    });

    expect((await routes).map((route) => [route.ShortName, route.Name, route.Group.Name, route.Color])).toEqual([
      ['12', 'Reveille', 'Off Campus', 'rgb(44,95,165)'],
      ['01', 'Bonfire', 'On Campus', 'rgb(214,68,39)']
    ]);
  });

  it("reads production's view where the application names none", () => {
    create().getRoutes().subscribe();

    const requests = http.match((request) =>
      request.url.startsWith('https://arc.ts.tamu.edu/arcgis/rest/services/Hosted/Bus_Routes_view/FeatureServer/1')
    );
    expect(requests).toHaveLength(2);
    requests.forEach((request) => request.flush({}));
  });

  it("lists every one of a route's stops in order, however many fields the view has", async () => {
    const stops = firstValueFrom(create(VIEW).getRouteStops('47'));

    const query = http.expectOne((request) => request.url.startsWith(`${VIEW}/1/query?`));
    expect(new URL(query.request.url).searchParams.get('where')).toBe("routenum='47'");
    query.flush({ features: [{ attributes: ROUTE_47 }] });

    expect(await stops).toEqual([
      '1. MSC',
      '2. Fish Pond - South',
      '9. Turf Lab - Outbound',
      '10. Equine Center - Outbound',
      '30. Lot 71',
      '31. Vet School - Inbound',
      '32. Wehner - Inbound'
    ]);
  });

  it('takes only the stopN fields, numbered, as the stop fields', () => {
    expect(routeStopFields(ROUTE_47)).toEqual(['stop1', 'stop2', 'stop9', 'stop10', 'stop11', 'stop30', 'stop31', 'stop32']);
  });

  /**
   * #1174: NW0104, NW0305 and NW4041 drew their route line and no stops at all. The two layers of the one
   * service spell those routes differently - layer 1 `NW0305`, layer 0 `0305` - so the stops query asked
   * for a code nothing holds and the server returned no rows.
   *
   * The `route` lists below are real, from production's view on 28 November 2026.
   */
  describe('which stops serve a route (#1174)', () => {
    it("accepts the stops layer's stripped spelling of a prefixed route, and the layer-1 spelling too", () => {
      expect(stopRouteCodes('NW0305')).toEqual(['NW0305', '0305']);
      expect(stopRouteCodes('NW0104')).toEqual(['NW0104', '0104']);
      expect(stopRouteCodes('NW4041')).toEqual(['NW4041', '4041']);
    });

    it('leaves a route with no letter prefix exactly as it is', () => {
      expect(stopRouteCodes('01')).toEqual(['01']);
      expect(stopRouteCodes('47')).toEqual(['47']);
      // `15R`'s letters are not a prefix, so there is nothing to strip. No stop names it in any form:
      // that is a data question for the GIS team, not something this can answer.
      expect(stopRouteCodes('15R')).toEqual(['15R']);
    });

    it('finds a prefixed route in a stop that lists it stripped', () => {
      // Bush Library, which serves 05 and the Bush Night route.
      expect(routeServesStop('05, 0305', 'NW0305')).toEqual(true);
      // Reed Arena, which does not.
      expect(routeServesStop('05, 08, 35, 36, 40, 41, 4041', 'NW0305')).toEqual(false);
    });

    it('matches a whole entry, never a substring', () => {
      // The trap: `04` is inside both `4041` and `0104`. Route 04 serves 11 stops and a substring match
      // would draw 39.
      expect(routeServesStop('05, 08, 35, 36, 40, 41, 4041', '04')).toEqual(false);
      expect(routeServesStop('04, 0104', '04')).toEqual(true);
      // And `01` is inside `0104`. MSC lists `04, 0104` and does not serve 01.
      expect(routeServesStop('04, 0104', '01')).toEqual(false);
      expect(routeServesStop('01, 04, 12, 22, 26, 27, 0104', '01')).toEqual(true);
      // A prefixed route must not match a different one that shares its digits.
      expect(routeServesStop('01, 0104', 'NW4041')).toEqual(false);
    });

    it('treats a missing or empty route list as serving nothing', () => {
      expect(routeServesStop(null, '01')).toEqual(false);
      expect(routeServesStop('', '01')).toEqual(false);
      expect(routeServesStop('   ', '01')).toEqual(false);
    });

    it('asks the service for the spelling the stops layer actually holds', async () => {
      const service = create(VIEW);
      const stops = firstValueFrom(
        (service as unknown as { routeStops: (code: string) => Observable<unknown[]> }).routeStops('NW0305')
      );

      const request = http.expectOne((candidate) => candidate.url.startsWith(VIEW + '/0/query?'));

      // The whole point: `%NW0305%` returned nothing from the server, so the stops never arrived to filter.
      expect(new URL(request.request.url).searchParams.get('where')).toEqual("route LIKE '%0305%'");

      request.flush({
        features: [
          {
            attributes: { objectid: 1, stopname: 'Bush Library', route: '05, 0305', stoptype: 'Time', stopclass: '' },
            geometry: { points: [[-96.3, 30.6]] }
          },
          {
            attributes: {
              objectid: 2,
              stopname: 'Reed Arena',
              route: '05, 08, 35, 36, 40, 41, 4041',
              stoptype: '',
              stopclass: ''
            },
            geometry: { points: [[-96.4, 30.7]] }
          }
        ]
      });

      const drawn = (await stops) as Array<{ name: string }>;

      // One of the two rows the pre-filter returned actually serves the route.
      expect(drawn.map((stop) => stop.name)).toEqual(['Bush Library']);
    });

    it('asks a numbered route for exactly what it asked before', async () => {
      const service = create(VIEW);

      firstValueFrom((service as unknown as { routeStops: (code: string) => Observable<unknown[]> }).routeStops('01'));

      const request = http.expectOne((candidate) => candidate.url.startsWith(VIEW + '/0/query?'));

      expect(new URL(request.request.url).searchParams.get('where')).toEqual("route LIKE '%01%'");

      request.flush({ features: [] });
    });
  });
});
