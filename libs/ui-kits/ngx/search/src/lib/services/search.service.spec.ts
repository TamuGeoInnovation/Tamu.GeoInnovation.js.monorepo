import { inject, TestBed } from '@angular/core/testing';

import {
  SearchProperties,
  SearchResult,
  SearchService,
  SearchSource,
  containsSearch,
  searchQueryParams
} from './search.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { env } from '@tamu-gisc/common/ngx/environment';
import { makeWhere } from '@tamu-gisc/common/utils/database';

describe('SearchService (no SearchSources)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        SearchService,
        {
          provide: env,
          useValue: { SearchSources: [] }
        }
      ],
      imports: [HttpClientTestingModule]
    }).compileComponents();
  });

  it('should be created', inject([SearchService], (searchService: SearchService) => {
    expect(searchService).toBeTruthy();
  }));

  it('should return undefined for invalid configurations', inject([SearchService], (searchService: SearchService) => {
    let console_error_result = '';
    console.error = (message: string) => {
      console_error_result = message;
    };

    expect(searchService.search({ sources: null } as unknown as SearchProperties)).toBeUndefined();
    expect(console_error_result).toEqual('Method expected a source array.');

    expect(searchService.search({ sources: [] } as unknown as SearchProperties)).toBeUndefined();
    expect(console_error_result).toEqual('Expected at least one source. Got 0.');

    expect(searchService.search({ sources: ['invalid_name'] } as unknown as SearchProperties)).toBeUndefined();
    expect(console_error_result).toEqual('At least one search source does not exist.');
  }));

  it('should clear correctly', inject([SearchService], (searchService: SearchService) => {
    searchService.clear();
    searchService.store.forEach((value) => {
      expect(value.features()).toHaveLength(0);
    });
  }));
});

describe('SearchResult', () => {
  it('should list features', () => {
    const search_result = new SearchResult({
      results: [
        {
          features: ['test'],
          breadcrumbs: {
            source: {
              source: 'tests'
            },
            value: 'probably nothings'
          }
        },
        {
          features: ['test2'],
          breadcrumbs: {
            source: {
              source: 'tests'
            },
            value: 'probably nothings'
          }
        }
      ]
    });
    expect(search_result.features()).toEqual(['test', 'test2']);
  });
});

describe('containsSearch', () => {
  it('finds what is typed anywhere in each key, ignoring case, with the shared query parameters', () => {
    expect(containsSearch(['name', 'zone_ID'])).toEqual({
      ...searchQueryParams,
      where: {
        keys: ['name', 'zone_ID'],
        operators: ['LIKE', 'LIKE'],
        wildcards: ['includes', 'includes'],
        transformations: ['UPPER', 'UPPER']
      }
    });
  });

  it('builds a where clause matching the term anywhere in any key, as the search service sends it', () => {
    const where = containsSearch(['name', 'zone_ID']).where;

    if (!where) {
      throw new Error('containsSearch gave no where clause');
    }

    const sql = makeWhere(
      where.keys,
      ['o12', 'o12'],
      where.operators,
      where.wildcards as string[],
      where.transformations as string[]
    );

    // ESCAPE lets a typed `%` or `_` be matched literally (#1790).
    expect(sql).toBe("UPPER(name) LIKE '%O12%' ESCAPE '\\' OR UPPER(zone_ID) LIKE '%O12%' ESCAPE '\\'");
  });
});

describe('SearchService fixedWhere', () => {
  let service: SearchService;
  let http: HttpTestingController;

  const source: SearchSource = {
    source: 'fixed-where-test',
    name: 'Fixed where',
    url: 'https://example.test/FeatureServer/4',
    queryParams: {
      ...containsSearch(['bldgname', 'bldgabbr']),
      fixedWhere: "zip = '75246'"
    },
    featuresLocation: 'features'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SearchService, { provide: env, useValue: { SearchSources: [] } }],
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(SearchService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const requestedWhere = (): string => {
    service.search({ sources: [source], values: ['den'], stateful: false }).subscribe();

    const request = http.expectOne((r) => r.url.startsWith(source.url));
    const where = new URL(request.request.url).searchParams.get('where');

    request.flush({ features: [] });

    return where;
  };

  it('keeps every match inside the fixed condition, whichever key matched', () => {
    expect(requestedWhere()).toBe(
      "(UPPER(bldgname) LIKE '%DEN%' ESCAPE '\\' OR UPPER(bldgabbr) LIKE '%DEN%' ESCAPE '\\') AND (zip = '75246')"
    );
  });

  it('does not send the fixed condition as a parameter of its own', () => {
    service.search({ sources: [source], values: ['den'], stateful: false }).subscribe();

    const request = http.expectOne((r) => r.url.startsWith(source.url));

    expect(new URL(request.request.url).searchParams.has('fixedWhere')).toBe(false);

    request.flush({ features: [] });
  });
});
/**
 * The visitor-parking search source, as the trip planner's parking queries also build theirs, sent to a service on the
 * development server, which reads the GIS2 geodatabase since 7 December 2026 and names a joined field without the
 * database part (#4143).
 */
describe('SearchService field names (#4143)', () => {
  let service: SearchService;
  let http: HttpTestingController;

  const url = 'https://gis.dev.example.test/arcgis/rest/services/TS/TS_Main/MapServer/6';
  const source: SearchSource = {
    source: 'visitor-parking-gis2-test',
    name: 'Visitor Parking',
    url,
    queryParams: {
      ...searchQueryParams,
      outFields: `GIS.TS.ParkingLots.FAC_CODE,
          GIS.TS.ParkingLots.LotName`,
      where: {
        keys: ['GIS.TS.ParkingLots.LotType', 'GIS.TS.ParkingLots.LotType'],
        operators: ['=', '=']
      }
    },
    featuresLocation: 'features'
  };

  const gis2 = {
    fields: ['TS.ParkingLots.FAC_CODE', 'TS.ParkingLots.LotName', 'TS.ParkingLots.LotType', 'TS.Lot_Use.LotName'].map(
      (name) => ({
        name
      })
    )
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SearchService, { provide: env, useValue: { SearchSources: [] } }],
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(SearchService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const search = () =>
    service.search({ sources: [source], values: [['Garage Visitor', 'Surface Visitor']], stateful: false }).subscribe();

  const sent = () => {
    const request = http.expectOne((r) => r.url.startsWith(`${url}/`));
    const params = new URL(request.request.url).searchParams;

    request.flush({ features: [] });

    return { where: params.get('where'), outFields: params.get('outFields') };
  };

  it('sends the names the service publishes', () => {
    search();
    http.expectOne(`${url}?f=json`).flush(gis2);

    expect(sent()).toEqual({
      where: "TS.ParkingLots.LotType = 'GARAGE VISITOR' OR TS.ParkingLots.LotType = 'SURFACE VISITOR'",
      outFields: 'TS.ParkingLots.FAC_CODE,TS.ParkingLots.LotName'
    });
  });

  it('asks the service for its fields once, however many searches follow', () => {
    search();
    http.expectOne(`${url}?f=json`).flush(gis2);
    sent();

    search();
    http.expectNone(`${url}?f=json`);

    expect(sent().where).toContain('TS.ParkingLots.LotType =');
  });

  it('sends the names as configured when the service does not say what it publishes', () => {
    search();
    http.expectOne(`${url}?f=json`).flush('down', { status: 500, statusText: 'Server Error' });

    expect(sent().where).toBe(
      "GIS.TS.ParkingLots.LotType = 'GARAGE VISITOR' OR GIS.TS.ParkingLots.LotType = 'SURFACE VISITOR'"
    );
  });
});
