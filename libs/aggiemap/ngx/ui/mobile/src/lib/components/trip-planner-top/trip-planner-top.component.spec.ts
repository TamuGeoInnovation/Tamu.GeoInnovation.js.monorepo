import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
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

@Component({ template: '' })
class StopSearchPage {}

/**
 * Tapping a stop opens that stop's search, and keeps the trip (#4133). The phone's trip planner is /map/m/trip, its page
 * an empty-path child, and a stop's search /map/m/search/:id beside it. The stop's box went to ['../../../search', i],
 * written in 2019 for the routes as they were then; with the routes as they are now that climbs past `m`, matches
 * nothing, and the visitor lands on /map/m with the trip gone. The routes below are the map's own shape, including the
 * empty-path route the map page sits on.
 */
describe('a stop on the phone trip planner', () => {
  afterEach(() => TestBed.resetTestingModule());

  it.each([0, 1])("opens stop %i's search, beside the trip planner", async (index) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'map',
            children: [
              {
                path: '',
                children: [
                  {
                    path: 'm',
                    children: [
                      { path: 'trip', children: [{ path: '', component: TripPlannerTopComponent }] },
                      { path: 'search/:id', children: [{ path: '', component: StopSearchPage }] }
                    ]
                  }
                ]
              }
            ]
          }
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

    const harness = await RouterTestingHarness.create('/map/m/trip');
    const boxes = (harness.routeNativeElement as HTMLElement).querySelectorAll<HTMLInputElement>('.points input');

    expect(boxes.length).toBe(2);

    boxes[index].click();
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe(`/map/m/search/${index}`);
  });
});
