import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Angulartics2 } from 'angulartics2';
import { of } from 'rxjs';

import { TestingService } from '@tamu-gisc/dev-tools/application-testing';
import { LastMapService } from '@tamu-gisc/aggiemap/ngx/common';

import { MainMapDiscoverApplications } from '../../definitions/main-map-discover-applications';
import { DiscoveryService } from '../../services/discovery/discovery.service';
import { discoveryServiceStub } from '../../services/discovery/discovery.service.stub';
import { AllMapsComponent } from './all-maps.component';

/**
 * The Campus Maps list is College Station first, then the other campuses alphabetically (#4218, #2494). It showed
 * campuses in registration order, which was tolerable with three and not with ten, and then left out the main campus
 * altogether. Rendered, because the order the visitor sees is the point.
 */
describe('AllMapsComponent campus map order', () => {
  // Deliberately not alphabetical: the order campuses were registered in.
  const REGISTRATION_ORDER = [
    'Galveston',
    'McAllen',
    'HSC Round Rock',
    'DC / Bush School',
    'Houston Space Institute',
    'HSC College of Dentistry',
    'Fort Worth Law School'
  ];

  const satellites = REGISTRATION_ORDER.map((name) => ({
    name,
    id: name.toLowerCase().replace(/[^a-z]+/g, '-'),
    source: 'internal',
    type: 'satellite-campus',
    mapTypes: ['campus'],
    thumbnail: './assets/images/campus/x.jpg',
    configuration: { id: name, eventDates: [] }
  }));

  // The real entry, not a copy, so the test fails if the main campus stops being offered at all. Last in the list the
  // service gives, as it is, so only the component can put it first.
  const collegeStation = MainMapDiscoverApplications.filter((app) => app.id === 'college-station');
  const campuses = [...satellites, ...collegeStation];

  const discoveryStub = discoveryServiceStub({
    getInternalDiscoverApplications: () => campuses,
    getVisibleInternalDiscoverApplications: () => [],
    getAllDiscoverApplications: () => campuses
  });

  afterEach(() => TestBed.resetTestingModule());

  it('lists College Station first, then the other campuses alphabetically by name', async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, RouterTestingModule, AllMapsComponent],
      providers: [
        { provide: Angulartics2, useValue: { eventTrack: { next: vi.fn() } } },
        { provide: DiscoveryService, useValue: discoveryStub },
        { provide: TestingService, useValue: { get: () => of(true) } },
        { provide: LastMapService, useValue: { url: '/map', path: '/map', queryParams: {}, fragment: undefined } }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    const fixture = TestBed.createComponent(AllMapsComponent);

    fixture.detectChanges();

    const listed = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.campus-tile-label')).map((label) =>
      (label.textContent ?? '').trim()
    );
    const alphabetical = [...REGISTRATION_ORDER].sort((a, b) => a.localeCompare(b));

    expect(collegeStation.map((app) => app.name)).toEqual(['College Station']);
    expect(listed).toEqual(['College Station', ...alphabetical]);
    expect(listed.slice(1)).not.toEqual(REGISTRATION_ORDER);
  });
});
