import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NEVER, of } from 'rxjs';

import { EsriMapService } from '@tamu-gisc/maps/esri';
import { TestingService } from '@tamu-gisc/dev-tools/application-testing';
import { TripPlannerService } from '@tamu-gisc/maps/feature/trip-planner';
import { DragService } from '@tamu-gisc/ui-kits/ngx/interactions/draggable';

import { TripPlannerTopComponent } from './trip-planner-top.component';

/**
 * The phone's trip planner is offered on every environment, as the desktop sidebar's is (#2804). It was
 * development-only, with a maintenance message elsewhere, while the routing network was not on production (#683).
 */
describe('TripPlannerTopComponent', () => {
  function render(isTesting: boolean): HTMLElement {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: TestingService, useValue: { get: () => of(isTesting) } },
        {
          provide: TripPlannerService,
          // The trip result the component reads, as the service shares it (#3487): none yet.
          useValue: { Stops: of([{ index: 0 }, { index: 1 }]), TravelOptions: NEVER, currentResult$: NEVER }
        },
        { provide: EsriMapService, useValue: { store: NEVER } },
        { provide: DragService, useValue: { states: NEVER } }
      ]
    });

    // The mode picker is left as an element: what is asked here is which of the two this renders.
    TestBed.overrideComponent(TripPlannerTopComponent, {
      set: { imports: [AsyncPipe], schemas: [CUSTOM_ELEMENTS_SCHEMA] }
    });

    const fixture = TestBed.createComponent(TripPlannerTopComponent);
    fixture.detectChanges();

    return fixture.nativeElement;
  }

  afterEach(() => TestBed.resetTestingModule());

  it.each([true, false])(
    'offers the from and to boxes and the travel modes, with development-only features on: %s',
    (isTesting) => {
      const element = render(isTesting);

      const boxes = Array.from(element.querySelectorAll<HTMLInputElement>('.points input'));

      expect(boxes.length).toBe(2);
      // A stop not yet chosen has no name: an empty box, not the word "undefined".
      expect(boxes.map((box) => box.value)).toEqual(['', '']);
      expect(element.querySelector('tamu-gisc-trip-planner-mode-picker-mobile')).not.toBeNull();
      expect(element.querySelector('.maintenance-message')).toBeNull();
    }
  );
});

/**
 * Tapping an endpoint's search box opens the search for that trip stop, and stays on the map it was tapped on
 * (#4212).
 *
 * It used to navigate `../../../search`, three levels up, which popped past the root to `/search/<index>`. No route
 * matches that, so the `**` route redirected to the map, and a visitor who tapped either box was thrown onto the
 * plain map and its ordinary search with the trip lost. Clicking a point on the map still worked, which is why it
 * read as the search being broken rather than the route.
 *
 * The route tree here is the shape of the real one - `map/m` with `trip`, `search/:id` and the phone map itself, and
 * the wildcard redirect - because what is being tested is how a relative address resolves against it. Asserting the
 * array passed to `navigate` would pin the mistake rather than catch it.
 */
describe('TripPlannerTopComponent, tapping a search box', () => {
  @Component({ template: 'omnisearch' })
  class StubOmnisearchComponent {}

  const harnessAt = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'map',
            children: [
              {
                path: 'm',
                children: [
                  { path: '', component: StubOmnisearchComponent },
                  { path: 'trip', children: [{ path: '', component: TripPlannerTopComponent }] },
                  { path: 'search/:id', component: StubOmnisearchComponent }
                ]
              }
            ]
          },
          { path: '**', redirectTo: 'map' }
        ]),
        { provide: TestingService, useValue: { get: () => of(true) } },
        {
          provide: TripPlannerService,
          useValue: { Stops: of([{ index: 0 }, { index: 1 }]), TravelOptions: NEVER, currentResult$: NEVER }
        },
        { provide: EsriMapService, useValue: { store: NEVER } },
        { provide: DragService, useValue: { states: NEVER } }
      ]
    });

    TestBed.overrideComponent(TripPlannerTopComponent, {
      set: { imports: [AsyncPipe], schemas: [CUSTOM_ELEMENTS_SCHEMA] }
    });

    return RouterTestingHarness.create(url);
  };

  afterEach(() => TestBed.resetTestingModule());

  it.each([
    [0, '/map/m/search/0'],
    [1, '/map/m/search/1']
  ])('opens the search for stop %i, at %s', async (index, expected) => {
    const harness = await harnessAt('/map/m/trip');
    const boxes = (harness.fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>('.points input');

    boxes[index].click();
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe(expected);
  });
});
