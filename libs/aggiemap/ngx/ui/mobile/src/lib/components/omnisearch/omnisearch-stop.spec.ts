import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NEVER } from 'rxjs';

import { RouterHistoryService } from '@tamu-gisc/common/ngx/router';
import { SearchResultSelectionService, TripPlannerService, TripPoint } from '@tamu-gisc/maps/feature/trip-planner';
import { DragService } from '@tamu-gisc/ui-kits/ngx/interactions/draggable';
import { SearchSelection } from '@tamu-gisc/ui-kits/ngx/search';

import { OmnisearchComponent } from './omnisearch.component';

import esri = __esri;

/**
 * A choice in a trip stop's search on a phone becomes that stop (#4136). The search is /map/m/search/:id. Choosing
 * Current Location left the stop empty: the search component sends a location as `selection: { name, latitude,
 * longitude }`, with no attributes or geometry, and the phone built its stop by hand from `selection.attributes` and
 * `selection.geometry`, so the stop had no coordinates and the trip planner left it out without a word. The desktop
 * builds its stops with `TripPoint.from`, which reads a location's coordinates.
 */
describe('a choice in a trip stop search on a phone', () => {
  async function chooseInStopSearch(stop: number, selection: SearchSelection<esri.Graphic>): Promise<TripPoint> {
    const setStops = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'map/m/search/:id', children: [{ path: '', component: OmnisearchComponent }] },
          { path: 'map/m/trip', children: [] }
        ]),
        { provide: RouterHistoryService, useValue: { last: () => NEVER } },
        { provide: TripPlannerService, useValue: { setStops } },
        { provide: DragService, useValue: { states: NEVER } },
        { provide: SearchResultSelectionService, useValue: { show: vi.fn() } }
      ]
    });

    // The search bar is left as an element: what is asked here is what the component does with a choice.
    TestBed.overrideComponent(OmnisearchComponent, { set: { imports: [AsyncPipe], schemas: [CUSTOM_ELEMENTS_SCHEMA] } });

    const component = await (
      await RouterTestingHarness.create()
    ).navigateByUrl(`/map/m/search/${stop}`, OmnisearchComponent);

    component.handleResult(selection);

    expect(setStops).toHaveBeenCalledTimes(1);

    const [points] = setStops.mock.calls[0] as [Array<TripPoint>];

    expect(points).toHaveLength(1);

    return points[0].normalize();
  }

  afterEach(() => TestBed.resetTestingModule());

  // What `SearchComponent.geolocate` emits for Current Location, as it is: its index is the search bar's own, 0.
  const currentLocation = new SearchSelection<esri.Graphic>({
    type: 'search-geolocation',
    selection: { name: 'Current Location', latitude: 30.6152, longitude: -96.341 } as unknown as esri.Graphic,
    result: {
      breadcrumbs: { source: { source: 'search-geolocation' }, value: { latitude: 30.6152, longitude: -96.341 } }
    } as unknown as SearchSelection<esri.Graphic>['result']
  });

  it.each([0, 1])('makes Current Location stop %i, where the visitor is', async (stop) => {
    const point = await chooseInStopSearch(stop, currentLocation);

    expect(point.index).toBe(stop);
    expect(point.normalized).toBe(true);
    expect(point.geometry).toEqual({ latitude: 30.6152, longitude: -96.341 });
    expect(point.attributes.name).toBe('Current Location');
  });

  it('makes a building the stop, with its name and where it is', async () => {
    const building = new SearchSelection<esri.Graphic>({
      // As `SearchComponent.setSelected` sends a chosen result.
      type: 'search',
      selection: {
        attributes: { bldgname: 'Memorial Student Center', number: '0454' },
        geometry: { type: 'point', x: -96.3415, y: 30.6123, spatialReference: { wkid: 4326 } }
      } as unknown as esri.Graphic,
      result: {
        breadcrumbs: { source: { source: 'building' }, value: 'msc' }
      } as unknown as SearchSelection<esri.Graphic>['result']
    });

    const point = await chooseInStopSearch(0, building);

    expect(point.index).toBe(0);
    expect(point.normalized).toBe(true);
    expect(point.attributes.name).toBe('Memorial Student Center');
    expect(point.geometry.latitude).toBeCloseTo(30.6123, 4);
    expect(point.geometry.longitude).toBeCloseTo(-96.3415, 4);
  });
});
