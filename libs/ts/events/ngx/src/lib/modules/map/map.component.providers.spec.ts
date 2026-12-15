import { EnvironmentInjector, createEnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

import { EnvironmentService } from '@tamu-gisc/common/ngx/environment';
import { EsriMapService, EsriModuleProviderService } from '@tamu-gisc/maps/esri';
import { SearchResultSelectionService } from '@tamu-gisc/maps/feature/trip-planner';
import { AltSearchHelper, SearchService } from '@tamu-gisc/ui-kits/ngx/search';

import { EVENT_MAP_PROVIDERS } from './map.component';

/**
 * A picked search result is drawn on this map, not the application's (#4179).
 *
 * `tamu-gisc-map` provides its own `EsriMapService`, and that is the instance its map is given. The service that draws a
 * picked search result was `providedIn: 'root'`, so on every parking and event map it called `selectFeatures` on the
 * root `EsriMapService`, which has no map there: "Map instances does not exist.", and nothing happened. Since #3607,
 * which made the three copies of that code one root service.
 */
describe("tamu-gisc-map's providers (#4179)", () => {
  it('give the search result handler the same EsriMapService as the map', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: EsriModuleProviderService, useValue: {} },
        { provide: Router, useValue: {} },
        { provide: ActivatedRoute, useValue: {} },
        { provide: SearchService, useValue: {} },
        // No layer sources: the services this map provides read them when they are made.
        { provide: EnvironmentService, useValue: { value: () => [] } },
        { provide: HttpClient, useValue: {} },
        { provide: AltSearchHelper, useValue: {} }
      ]
    });

    const map = createEnvironmentInjector(EVENT_MAP_PROVIDERS, TestBed.inject(EnvironmentInjector));
    const mapService = map.get(EsriMapService);
    const handler = map.get(SearchResultSelectionService) as unknown as { mapService: EsriMapService };

    expect(mapService).not.toBe(TestBed.inject(EsriMapService));
    expect(handler.mapService === mapService, "the handler's EsriMapService is the map's own").toBe(true);
  });
});
