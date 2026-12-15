import { TestBed } from '@angular/core/testing';

import { EventConfiguration } from '@tamu-gisc/ts/events/ngx';

import { InternalDiscoverApplication } from '../../interfaces/discover-application.interface';
import { getApplicationRoute } from '../../components/discover.utils';
import { DiscoveryService, isListed } from './discovery.service';

describe('DiscoveryService', () => {
  let service: DiscoveryService;

  beforeEach(() => {
    // DiscoveryService takes no constructor dependencies, so an empty testing module is all
    // `inject` needs. Anything added to the service later has to be provided here.
    TestBed.configureTestingModule({});
    service = TestBed.inject(DiscoveryService);
  });

  it('defaults standard event maps to the campus tab', () => {
    const applications = service.getInternalDiscoverApplications();
    const aggielandSaturday = applications.find((app) => app.id === 'aggieland-saturday');

    expect(aggielandSaturday?.mapTypes).toEqual(['campus']);
  });

  it('keeps general parking maps in the parking tab', () => {
    const applications = service.getInternalDiscoverApplications();
    const accessibleParking = applications.find((app) => app.id === 'accessible-parking');

    expect(accessibleParking?.mapTypes).toEqual(['parking']);
  });

  it('supports explicit discover tab overrides for athletics and campus parking maps', () => {
    const applications = service.getInternalDiscoverApplications();
    // The football event's discover id is 'gameday-parking' (FootballParkingConfiguration.id),
    // not 'football-parking'. The old id made `find` return undefined, so the assertion
    // below compared undefined against 'athletics' rather than checking the override.
    const football = applications.find((app) => app.id === 'gameday-parking');
    const moveIn = applications.find((app) => app.id === 'move-in');

    expect(football?.mapTypes).toEqual(['athletics']);
    expect(moveIn?.mapTypes).toEqual(['campus']);
  });

  it('lists a map on every page named in mapTypes', () => {
    const applications = service.getInternalDiscoverApplications();
    // Kickoff at Kyle was the example until the 150th maps were retired (#2068); a retired map is listed nowhere.
    const parade = applications.find((app) => app.id === 'aggie-family-parade');

    // The 150th maps belong on Campus Events and on the anniversary page. Declaring the second
    // must not cost them the first, which is what a single `mapType` would have done.
    expect(parade?.mapTypes).toEqual(['campus', '150']);
  });

  it('supports explicit discover tab overrides for operations maps', () => {
    const applications = service.getInternalDiscoverApplications();
    const constructionMap = applications.find((app) => app.id === 'construction-map');

    expect(constructionMap?.mapTypes).toEqual(['operations']);
  });

  // The one rule every listing page shares, in place of the four hand-written copies (#3470). The copies were not
  // all the same, which is the point: the Parking & Transportation page took the production-only list and so hid a
  // development-only map on development too.
  describe('the one listing rule', () => {
    it('lists a map with no visible field on either environment', () => {
      expect(isListed({}, false)).toBe(true);
      expect(isListed({}, true)).toBe(true);
    });

    it('lists a visible map on either environment', () => {
      expect(isListed({ visible: true }, false)).toBe(true);
      expect(isListed({ visible: true }, true)).toBe(true);
    });

    it('lists a development-only map only where development features are on', () => {
      expect(isListed({ developmentOnly: true }, true)).toBe(true);
      expect(isListed({ developmentOnly: true }, false)).toBe(false);
    });

    // `visible: false` means "not in the listings", on every environment (#1704). It meant "not in production's
    // listings", so development offered the undated Move Out beside its three dated periods, which is what #1691 set
    // out to stop, and development stopped showing what production would.
    it('never lists a map with visible: false, on either environment (#1704)', () => {
      expect(isListed({ visible: false }, true)).toBe(false);
      expect(isListed({ visible: false }, false)).toBe(false);
    });

    it('offers the undated Move Out on neither environment, and its three dated periods on both (#1704)', () => {
      for (const isTesting of [true, false]) {
        const listed = service.listedApplications(isTesting).map((app) => getApplicationRoute(app).join('/'));

        expect(listed).not.toContain('/events/move-out');
        expect(listed).toEqual(
          expect.arrayContaining(['/events/spring-move-out', '/events/summer-i-move-out', '/events/summer-ii-move-out'])
        );
      }
    });

    it('gives a development-only map to a listing on development and withholds it on production', () => {
      const onDevelopment = service.listedApplications(true).map((app) => app.id);
      const onProduction = service.listedApplications(false).map((app) => app.id);

      expect(onDevelopment).toContain('ncaa-volleyball');
      expect(onProduction).not.toContain('ncaa-volleyball');
    });

    it('is the same rule the production-only list uses, so the two cannot drift', () => {
      expect(service.getVisibleInternalDiscoverApplications().map((app) => app.id)).toEqual(
        service.listedApplications(false).map((app) => app.id)
      );
    });
  });

  it('treats visible maps as public by default', () => {
    const applications = service.getInternalDiscoverApplications();
    const aggielandSaturday = applications.find((app) => app.id === 'aggieland-saturday');

    expect(aggielandSaturday?.visible).toBe(true);
  });

  // Micromobility was the example here until #2895 sent it to production; the NCAA Volleyball map is the
  // development-only one now. The pair of assertions is what matters: marked development-only, and absent from the
  // list the public pages render. It is not `visible: false`, which would hide it on development too (#1704).
  it('keeps a development-only map off the public lists (#2713)', () => {
    const volleyball = service.getInternalDiscoverApplications().find((app) => app.id === 'ncaa-volleyball');

    expect(volleyball?.developmentOnly).toBe(true);
    expect(volleyball?.visible).toBe(true);
    expect(service.getVisibleInternalDiscoverApplications().map((app) => app.id)).not.toContain('ncaa-volleyball');
  });

  // #2895: both went to production together, so neither may be hidden any more.
  it('lists Micromobility and Sustainable Transportation on every environment (#2895)', () => {
    const visible = service.getVisibleInternalDiscoverApplications().map((app) => app.id);

    expect(visible).toContain('micromobility');
    expect(visible).toContain('sustainable-transportation');
  });

  describe('retired maps', () => {
    // Events that are over are marked `status: 'retired'` (#1098). Their definitions stay so old
    // links still resolve. `visible: false` only hid them from production, so dev kept offering them
    // in search and testing them every night.
    const retired = [
      'savannah-bananas-parking',
      'softball-regionals-2025',
      'troubadour-festival-2025',
      'argentina-vs-honduras-2026'
    ];

    it('are left out of search and the listing pages', () => {
      const listed = service.getAllDiscoverApplications().map((app) => app.id);

      expect(listed.filter((id) => retired.includes(id))).toEqual([]);
    });

    it('are kept when asked for, as the development-only All Events list does', () => {
      const listed = service.getInternalDiscoverApplications({ includeRetired: true }).map((app) => app.id);

      expect(retired.filter((id) => listed.includes(id))).toEqual(retired);
    });
  });

  it('filters hidden maps from the public discover lists', () => {
    const visibleApp = createDiscoverApplication({ id: 'visible', showInQuickLinks: true });
    const hiddenApp = createDiscoverApplication({ id: 'hidden', visible: false, showInQuickLinks: true });

    vi.spyOn(service, 'getInternalDiscoverApplications').mockReturnValue([visibleApp, hiddenApp]);

    expect(service.getVisibleInternalDiscoverApplications()).toEqual([visibleApp]);
    expect(service.getQuickLinkApplications()).toEqual([visibleApp]);
  });
  /**
   * The campus maps page draws its picture from `app.thumbnail` (#1245). The service builds each
   * application by copying named fields off the definition, so a field the definition declares but
   * the copy omits is silently dropped: the page renders a heading with a blank area where the
   * picture should be, and every definition-side check still passes.
   *
   * This asks the question the page asks - does the object the template binds to carry a thumbnail -
   * rather than whether the definition declares one.
   */
  it.each(['galveston', 'mcallen', 'dc-bush-school'])('carries the %s thumbnail through to the page', (id) => {
    const campus = service.getInternalDiscoverApplications().find((app) => app.id === id);

    expect(campus).toBeDefined();
    expect(campus?.thumbnail).toBe(`./assets/images/campus/${id}.jpg`);
  });

  /**
   * Kiosk maps are embedding targets, not maps to offer a visitor: they are listed only in the
   * development-only Kiosk Maps section, and never in search or All Maps (#1392, #1975).
   */
  describe('kiosk maps', () => {
    it.each(['dining', 'football-tailgating'])('lists %s only in the Kiosk Maps section', (id) => {
      expect(service.getKioskDiscoverApplications().map((app) => app.id)).toContain(id);
      expect(service.getInternalDiscoverApplications({ includeRetired: true }).map((app) => app.id)).not.toContain(id);
      // Internal only: an unrelated external "Dining" experiment shares the dining kiosk's id.
      const listed = service.getAllDiscoverApplications().filter((app) => app.source === 'internal');

      expect(listed.map((app) => app.id)).not.toContain(id);
    });
  });

  /**
   * The order the Quick Links block renders in, read from the real definitions.
   *
   * Nothing asserted it until #4167. The tests above fabricate applications, and
   * `event-maps.component.spec.ts` asserts a stub's two entries, so the numbers in the seven definition
   * files that declare one had never been read by a check. That is the quietest way for this to break:
   * `resolveQuickLinkOrder` answers a duplicate or a negative with a `console.warn` and sends the entry to
   * the end of the list, so the page still renders and nothing fails.
   *
   * Micromobility is first on purpose (#4167). It is the one map in the block about getting around campus
   * rather than leaving a car somewhere, and until now it could be reached only three pages deep: All Maps,
   * the Parking & Transportation tile, then the Transportation section above the parking columns.
   */
  describe('the quick links block', () => {
    const declaredOrder = [
      'Micromobility',
      'Campus Main Parking',
      'Visitor Parking',
      'Accessible Parking',
      'Timed Parking',
      'Night / Weekend',
      'Break / Summer',
      // Eighth so the block's two columns balance at four each (#4175). Seasonal, unlike every other entry: it is the
      // next university ceremony, and #4176 is why it went straight on Spring rather than on Fall first.
      'Spring Commencement Ceremony'
    ];

    it('lists every quick link in its declared order, Micromobility first', () => {
      expect(service.getQuickLinkApplications().map((app) => app.name)).toEqual(declaredOrder);
    });

    /**
     * The numbers themselves, not just the result: an entry with no `quickLinkOrder`, or one sharing a
     * number with another, lands in the fallback group at the end of the list. With eight entries that is
     * invisible in the order above whenever the clash happens to sort the same way.
     */
    it('gives each quick link a number of its own, so none falls back to the end of the list', () => {
      const orders = service
        .getVisibleInternalDiscoverApplications()
        .filter((app) => app.showInQuickLinks === true)
        .map((app) => app.quickLinkOrder);

      // Sorted, because this list is in definition order: what is asserted is that the eight numbers are
      // 1 to 8 with none missing, shared or absent, not which definition file comes first.
      expect([...orders].sort((a, b) => (a ?? 0) - (b ?? 0))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });
  });
});

function createDiscoverApplication(overrides: Partial<InternalDiscoverApplication> = {}): InternalDiscoverApplication {
  const configuration: EventConfiguration = {
    id: overrides.id ?? 'test-map',
    name: overrides.name ?? 'Test Map',
    applicationName: 'Test Application',
    shortApplicationName: 'Test App',
    eventDates: []
  };

  return {
    id: 'test-map',
    name: 'Test Map',
    description: '',
    source: 'internal',
    type: 'event',
    mapTypes: ['campus'],
    configuration,
    ...overrides
  };
}
