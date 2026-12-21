import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';

import { EnvironmentService } from '@tamu-gisc/common/ngx/environment';
import { LocalStoreService } from '@tamu-gisc/common/ngx/local-store';
import { NotificationService } from '@tamu-gisc/common/ngx/ui/notification';
import { TestingService } from '@tamu-gisc/dev-tools/application-testing';
import { ResponsiveService } from '@tamu-gisc/dev-tools/responsive';
import { ModalService } from '@tamu-gisc/ui-kits/ngx/layout/modal';
import {
  BasemapGalleryService,
  aggiemapBasemap,
  aggiemapLightBasemap,
  aggiemapRasterBasemap
} from '@tamu-gisc/maps/feature/basemap';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { MapConfig } from '@tamu-gisc/maps/esri';

import { TailgatingConfiguration } from '../../definitions/tailgating.definitions';
import { EventService } from '../../services/event/event.service';
import { EventSettingsService } from '../../services/settings/event-settings.service';
import { MapComponent } from './map.component';

// The generated `describe('MapComponent')` block that used to sit here declared the component in a
// TestBed with no providers. MapComponent injects roughly a dozen services -- EnvironmentService,
// EsriMapService, TripPlannerService, LegendService, LayerListService and more -- so it could never
// construct. It asserted only `toBeTruthy()`, which the build already guarantees. The
// event-passed-flow block below is the real coverage: it builds the component with mocks and
// exercises actual behaviour.
// A map whose event is over says so in a notice, and opens no dialog over the map (#2068): sixteen maps whose dates had
// all passed met every visitor with a dialog they had to clear before they could use the map.
describe('MapComponent (event-passed flow)', () => {
  let componentInstance: MapComponent;
  let mockModalService: Partial<any>;
  let mockNotificationService: { toast: ReturnType<typeof vi.fn> };
  let mockEventSettingsService: Partial<any>;

  function build(configuration: object) {
    mockModalService = {
      open: vi.fn(() => ({ subscribe: (cb: any) => cb(true) }))
    };
    mockNotificationService = { toast: vi.fn() };

    mockEventSettingsService = {
      hasSettings: false,
      hasOptions: false,
      eventConfiguration: vi.fn(() => ({ configuration })),
      queryParamsFromSettings: ''
    };

    TestBed.resetTestingModule();
    componentInstance = TestBed.configureTestingModule({
      providers: [
        { provide: ResponsiveService, useValue: { isMobile: of(false) } },
        { provide: EnvironmentService, useValue: { value: vi.fn(() => ({})) } },
        { provide: NotificationService, useValue: mockNotificationService },
        { provide: TestingService, useValue: { get: vi.fn(() => of(false)) } },
        { provide: Router, useValue: { navigate: vi.fn() } },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParams: {} }, parent: null } },
        { provide: LocalStoreService, useValue: { getStorageObjectKeyValue: vi.fn(() => null) } },
        { provide: EventSettingsService, useValue: mockEventSettingsService },
        { provide: EventService, useValue: {} },
        { provide: ModalService, useValue: mockModalService },
        { provide: BasemapGalleryService, useValue: { applyNearmapCaptureFromUrl: vi.fn() } }
      ]
    }).runInInjectionContext(() => new MapComponent());
  }

  it('says the event has passed in a notice, and opens no dialog over the map', () => {
    build({ id: 'test-event', eventDates: ['2020-01-01'] });
    componentInstance.ngOnInit();

    expect(mockModalService.open).not.toHaveBeenCalled();
    expect(mockNotificationService.toast).toHaveBeenCalledTimes(1);
    expect(mockNotificationService.toast.mock.calls[0][0]).toMatchObject({
      id: 'event-passed-test-event',
      title: 'This event has passed'
    });
  });

  it("uses a map's own wording for the notice", () => {
    build({
      id: 'tailgating',
      eventDates: ['2020-01-01'],
      eventPassedWarning: {
        title: 'Football season is over',
        message: 'From last season.',
        followupMessage: 'Subject to change.'
      }
    });
    componentInstance.ngOnInit();

    expect(mockNotificationService.toast.mock.calls[0][0]).toMatchObject({
      title: 'Football season is over',
      message: 'From last season. Subject to change.'
    });
  });

  it('raises no notice for an event still to come', () => {
    build({ id: 'test-event', eventDates: ['2099-01-01'] });
    componentInstance.ngOnInit();

    expect(mockNotificationService.toast).not.toHaveBeenCalled();
  });

  // A map's own notice (a venue change, a closure) is still a dialog the visitor acknowledges, and only before the
  // event. Its smoke check has no map to open since the only map with one was retired (#2068), so it is held here.
  it("opens a map's own notice for an event still to come, and not once it has passed", () => {
    const notice = { title: 'Venue change', message: 'Moved indoors.', sessionKey: 'test-notice' };

    build({ id: 'test-event', eventDates: ['2099-01-01'], notice });
    componentInstance.ngOnInit();
    expect(mockModalService.open).toHaveBeenCalledWith(expect.anything(), { data: notice });

    build({ id: 'test-event', eventDates: ['2020-01-01'], notice });
    componentInstance.ngOnInit();
    expect(mockModalService.open).not.toHaveBeenCalled();
  });
});

// The basemap a map opens on. A visitor's last choice is saved by id, and Aerial Imagery's id cannot be
// turned back into a basemap on load (#1692): the Football Tailgating map opened with no basemap and no
// zoom levels. A map read against campus can say to open on the campus basemap instead.
describe('MapComponent (opening basemap)', () => {
  function openingBasemap(options: { configuration?: object; saved?: string; urlBasemap?: string }) {
    // Set by the subscription below, which the ReplaySubject runs during ngOnInit.
    let basemap: MapConfig['basemap']['basemap'] | undefined;

    const component = TestBed.configureTestingModule({
      providers: [
        { provide: ResponsiveService, useValue: { isMobile: of(false) } },
        { provide: EnvironmentService, useValue: { value: vi.fn(() => ({})) } },
        { provide: NotificationService, useValue: {} },
        { provide: TestingService, useValue: { isTesting: true, get: vi.fn(() => of(true)) } },
        { provide: Router, useValue: { navigate: vi.fn() } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParams: options.urlBasemap ? { basemap: options.urlBasemap } : {} }, parent: null }
        },
        {
          provide: LocalStoreService,
          useValue: { getStorageObjectKeyValue: vi.fn(() => (options.saved ? { basemap: options.saved } : null)) }
        },
        {
          provide: EventSettingsService,
          useValue: {
            hasSettings: false,
            hasOptions: false,
            eventConfiguration: vi.fn(() => ({ configuration: { id: 'test-event', ...options.configuration } })),
            queryParamsFromSettings: ''
          }
        },
        { provide: EventService, useValue: {} },
        { provide: ModalService, useValue: { open: vi.fn() } },
        { provide: BasemapGalleryService, useValue: { applyNearmapCaptureFromUrl: vi.fn() } }
      ]
    }).runInInjectionContext(() => new MapComponent());

    component.config.subscribe((config) => (basemap = config.basemap.basemap));
    component.ngOnInit();
    component.ngOnDestroy();
    TestBed.resetTestingModule();

    return basemap;
  }

  it('opens a campus map on the campus basemap, even after Aerial Imagery was last chosen', () => {
    expect(openingBasemap({ configuration: { basemap: 'campus' }, saved: 'nearmap_cs_basemap' })).toEqual(aggiemapBasemap());
  });

  it('opens a campus map on the campus basemap when nothing was saved', () => {
    expect(openingBasemap({ configuration: { basemap: 'campus' } })).toEqual(aggiemapBasemap());
  });

  it('still opens a campus map on a basemap named in its link', () => {
    expect(openingBasemap({ configuration: { basemap: 'campus' }, urlBasemap: 'streets-vector' })).toBe('streets-vector');
  });

  it('leaves other maps on the basemap the visitor last chose', () => {
    expect(openingBasemap({ saved: 'gray-vector' })).toBe('gray-vector');
  });

  it('opens a raster-campus map on Aggieland raster, October 2026, even after Aerial Imagery was last chosen', () => {
    const basemap = openingBasemap({ configuration: { basemap: 'campus-raster' }, saved: 'nearmap_cs_basemap' });

    expect(basemap).toEqual(aggiemapRasterBasemap(true));
    expect((basemap as { title: string }).title).toBe('Aggieland raster, October 2026');
  });

  it('still opens a raster-campus map on a basemap named in its link', () => {
    expect(openingBasemap({ configuration: { basemap: 'campus-raster' }, urlBasemap: 'gray-vector' })).toBe('gray-vector');
  });

  it('opens a light-campus map on the light campus basemap, even after Aerial Imagery was last chosen (#4214)', () => {
    const basemap = openingBasemap({ configuration: { basemap: 'campus-light' }, saved: 'nearmap_cs_basemap' });

    expect(basemap).toEqual(aggiemapLightBasemap(Connections.campusLightBasemapUrl));
    expect((basemap as { title: string }).title).toBe('Aggieland light');
  });

  it('still opens a light-campus map on a basemap named in its link (#4214)', () => {
    expect(openingBasemap({ configuration: { basemap: 'campus-light' }, urlBasemap: 'aggie_basemap' })).toBe(
      'aggie_basemap'
    );
  });

  it('opens Football Tailgating on Aggieland raster, October 2026', () => {
    expect(TailgatingConfiguration.basemap).toBe('campus-raster');
  });
});
