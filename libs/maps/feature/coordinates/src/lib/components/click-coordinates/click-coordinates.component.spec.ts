import type { Mock } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import * as projectOperator from '@arcgis/core/geometry/operators/projectOperator.js';

import { EsriMapService, EsriModuleProviderService } from '@tamu-gisc/maps/esri';

import { ClickCoordinatesComponent } from './click-coordinates.component';

// Esri's project operator, loaded only for a click in a projected reference. Mocked, so the test neither
// loads @arcgis/core's ES modules nor depends on the engine's WebAssembly.
const mockWGS84 = { wkid: 4326 };
vi.mock('@arcgis/core/geometry/operators/projectOperator.js', () => ({ load: vi.fn(), execute: vi.fn() }));
vi.mock('@arcgis/core/geometry/SpatialReference.js', () => ({ __esModule: true, default: { WGS84: mockWGS84 } }));

/**
 * The latitude and longitude of the last click on the map, shown bottom left on the main map.
 */
describe('ClickCoordinatesComponent', () => {
  /**
   * Stands in for a view: `on(name)` keeps each handler by its event, so a test can click, or press a key on the map. Its
   * centre is where a key leaves the map, and it is always stationary, so a key's pan has finished.
   */
  const handlers: Record<string, (event: object) => void> = {};
  const click = (mapPoint: object) => handlers['immediate-click']({ mapPoint });
  const press = (key: string) => handlers['key-up']({ key });

  const view = {
    center: { x: -10724900.1, y: 3584200.7, longitude: -96.345, latitude: 30.6135 },
    stationary: true,
    on: vi.fn((name: string, handler: (event: object) => void) => {
      handlers[name] = handler;

      return { remove: vi.fn() };
    })
  };

  // ArcGIS's reactiveUtils, as the module provider hands it over: the view is always stationary here.
  const moduleProvider = { require: vi.fn(async () => [{ whenOnce: vi.fn(async () => true) }]) };

  async function create() {
    TestBed.configureTestingModule({
      imports: [ClickCoordinatesComponent],
      providers: [
        { provide: EsriMapService, useValue: { store: of({ map: {}, view }) } },
        { provide: EsriModuleProviderService, useValue: moduleProvider }
      ]
    });

    const fixture = TestBed.createComponent(ClickCoordinatesComponent);

    fixture.detectChanges();

    return fixture;
  }

  async function settle(fixture: Awaited<ReturnType<typeof create>>) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
  }

  it('shows the latitude and longitude of a click in Web Mercator', async () => {
    const fixture = await create();

    click({ x: -10724829.6, y: 3584134.3, longitude: -96.344672, latitude: 30.61306 });
    await settle(fixture);

    expect(fixture.nativeElement.textContent).toContain('Latitude: 30.61306');
    expect(fixture.nativeElement.textContent).toContain('Longitude: -96.34467');
    expect(projectOperator.execute).not.toHaveBeenCalled();
  });

  it('projects a click in a projected reference to latitude and longitude (#1875)', async () => {
    // Dev's main map in 2D is in Texas Centric (wkid 32139), where Esri leaves longitude and latitude null.
    const mapPoint = { x: 1082345.89, y: 3111767.64, longitude: null, latitude: null, spatialReference: { wkid: 32139 } };

    (projectOperator.load as Mock).mockResolvedValue(undefined);
    (projectOperator.execute as Mock).mockReturnValue({ x: -96.344672, y: 30.61306 });

    const fixture = await create();

    click(mapPoint);
    await settle(fixture);

    expect(projectOperator.execute).toHaveBeenCalledWith(mapPoint, mockWGS84);
    expect(fixture.nativeElement.textContent).toContain('Latitude: 30.61306');
    expect(fixture.nativeElement.textContent).toContain('Longitude: -96.34467');
  });

  /**
   * #3969. Without a mouse the box never appeared: it answered only a click. A key that moves the map, the viewfinder's
   * own, now shows the map's centre, and the box is a button the keyboard reaches.
   */
  describe('by keyboard (#3969)', () => {
    it("shows the map centre's latitude and longitude after a key moves the map", async () => {
      const fixture = await create();

      press('ArrowUp');
      await settle(fixture);
      await settle(fixture);

      expect(fixture.nativeElement.textContent).toContain('Latitude: 30.61350');
      expect(fixture.nativeElement.textContent).toContain('Longitude: -96.34500');
    });

    it('shows nothing for a key that does not move the map', async () => {
      const fixture = await create();

      press('a');
      await settle(fixture);
      await settle(fixture);

      expect(fixture.nativeElement.querySelector('.point-coords')).toBeNull();
    });

    it('is a button the keyboard reaches, which Enter and Space click, as a click copies', async () => {
      const fixture = await create();

      press('ArrowUp');
      await settle(fixture);
      await settle(fixture);

      const box: HTMLElement = fixture.nativeElement.querySelector('.point-coords');
      const clicked = vi.spyOn(box, 'click');

      expect(box.getAttribute('tabindex')).toBe('0');
      expect(box.getAttribute('role')).toBe('button');
      expect(box.getAttribute('aria-label')).toBe('Copy the coordinates 30.61350, -96.34500');

      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      box.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));

      expect(clicked).toHaveBeenCalledTimes(2);
    });
  });
});
