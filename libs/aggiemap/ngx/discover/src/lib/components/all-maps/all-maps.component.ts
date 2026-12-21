import { Component, OnInit, inject } from '@angular/core';
import { Params, Router, RouterLink } from '@angular/router';
import { FormControl } from '@angular/forms';
import { combineLatest, Observable } from 'rxjs';
import { debounceTime, map, shareReplay, startWith } from 'rxjs/operators';

import { TestingService } from '@tamu-gisc/dev-tools/application-testing';
import { nextEventDate } from '@tamu-gisc/common/utils/date';

import {
  DiscoverApplication,
  ExternalDiscoverApplication,
  InternalDiscoverApplication
} from '../../interfaces/discover-application.interface';
import { DiscoveryService, FEATURED_PARKING_ID, isListed } from '../../services/discovery/discovery.service';
import { LastMapService } from '@tamu-gisc/aggiemap/ngx/common';
import { getApplicationRoute, getNextEventDate, isCampusApplication, sortCampusApplications } from '../discover.utils';
import { QuickLinkItem, QuickLinksComponent } from '../quick-links/quick-links.component';
import { VisitMapsNavComponent } from '../visit-maps-nav/visit-maps-nav.component';
import { AutocompleteComponent } from '@tamu-gisc/ui-kits/ngx/forms';
import { AutocompleteOptionTemplateDirective } from '@tamu-gisc/ui-kits/ngx/forms';
import { CopyComponent } from '@tamu-gisc/ui-kits/ngx/interactions/clipboard';

import { AsyncPipe, UpperCasePipe } from '@angular/common';
import { FooterComponent } from '@tamu-gisc/aggiemap/ngx/ui/shared';

/**
 * "All Maps" landing page. Surfaces the Visit Maps quick links, a map search, and the top upcoming
 * events. The dev-only "All Events" and "Experimental Applications" sections are preserved here.
 */
@Component({
  selector: 'tamu-gisc-aggiemap-all-maps',
  templateUrl: './all-maps.component.html',
  styleUrls: ['./all-maps.component.scss'],
  imports: [
    RouterLink,
    VisitMapsNavComponent,
    AutocompleteComponent,
    AutocompleteOptionTemplateDirective,
    QuickLinksComponent,
    CopyComponent,
    FooterComponent,
    AsyncPipe,
    UpperCasePipe
  ]
})
export class AllMapsComponent implements OnInit {
  private readonly rt = inject(Router);
  private readonly discoveryService = inject(DiscoveryService);
  private readonly dev = inject(TestingService);
  private readonly lastMap = inject(LastMapService);

  public readonly mainParkingRoute = ['/parking', FEATURED_PARKING_ID];

  public externalApplications: ExternalDiscoverApplication[];
  private internalApplications: InternalDiscoverApplication[];
  private allApplications: DiscoverApplication[];

  /**
   * The development-only All Events list keeps every event, retired ones included: it is where the
   * team finds a map that no longer works (#1098). Every other list leaves retired maps out.
   */
  private allEventApplications: InternalDiscoverApplication[];

  /**
   * Dev-only listing of "kiosk" (sidebar-free, preset-layer) maps, surfaced here with their full,
   * shareable URLs so the team embedding them (e.g. in a mobile app webview) can copy them. Never
   * shown in prod and never searchable, even in dev - see `DiscoveryService.getKioskDiscoverApplications`.
   */
  public kioskApplications: Array<InternalDiscoverApplication & { url: string }> = [];

  /**
   * The campus maps: College Station first (#4218), then the satellites (Galveston, McAllen, DC Bush School and the
   * rest), listed on every environment since #1482.
   *
   * They remain filtered out of the map search in both environments, on purpose: that search is
   * College Station's, and a Galveston building answering a search made there would be a worse
   * result than no result. This section and the Visit Maps tile are the only entry points, which is
   * why each card carries a copy field.
   */
  public campusApplications: Array<InternalDiscoverApplication & { url: string }> = [];

  /**
   * The campuses this environment lists: all of them on development, and on production only those
   * not development-only (#2437, #2438). The template reads this, not `campusApplications`.
   */
  public visibleCampusApplications: Observable<Array<InternalDiscoverApplication & { url: string }>>;

  public upcomingApplications: InternalDiscoverApplication[] = [];
  public quickLinks: QuickLinkItem[] = [];

  public searchControl = new FormControl();
  public filteredApplications: Observable<DiscoverApplication[]>;
  public isDev: Observable<boolean>;

  public readonly getApplicationRoute = getApplicationRoute;
  public readonly getNextEventDate = getNextEventDate;

  /**
   * Where the breadcrumb's first crumb points: the map the visitor was last looking at, rather than
   * always the main campus map. Someone who opened this page from an event map expects to be
   * returned there. See LastMapService.
   *
   * Path only. The query and fragment are bound separately below, because `[routerLink]` encodes a
   * `?` into the path when given a whole URL as a string.
   */
  public get lastMapPath(): string {
    return this.lastMap.path;
  }

  public get lastMapQueryParams(): Params {
    return this.lastMap.queryParams;
  }

  public get lastMapFragment(): string | undefined {
    return this.lastMap.fragment;
  }

  public ngOnInit(): void {
    this.isDev = this.dev.get('isTesting');
    this.internalApplications = this.discoveryService.getInternalDiscoverApplications();
    this.allEventApplications = this.discoveryService.getInternalDiscoverApplications({ includeRetired: true });
    this.externalApplications = this.discoveryService.getExternalDiscoverApplications();
    // Satellite-campus maps have their own dedicated "Campus Maps" listing page and are deliberately
    // left out of the general map search, on production as well as development (#1482): that search
    // is College Station's.
    this.allApplications = this.discoveryService
      .getAllDiscoverApplications()
      .filter((app) => !(app.source === 'internal' && app.type === 'satellite-campus'));
    this.kioskApplications = this.discoveryService.getKioskDiscoverApplications().map((app) => ({
      ...app,
      url: `${window.location.origin}${getApplicationRoute(app).join('/')}`
    }));
    // Sourced from the internal list rather than a dedicated service method: unlike kiosk maps,
    // satellite-campus maps are ordinary discover applications and are only excluded from search.
    //
    // A development-only campus is listed on development alone (#2437,
    // #2438). The unfiltered list is used because this page is the campuses' only listing, so the
    // gate is applied here against `isTesting` rather than by taking the visible-filtered list, which
    // would hide them on development too.
    //
    // College Station is listed too, first (#4218): it is the main map's own entry, so it is a main-map, not a
    // satellite-campus, and was filtered out until then.
    this.campusApplications = sortCampusApplications(this.internalApplications.filter(isCampusApplication)).map((app) => ({
      ...app,
      url: `${window.location.origin}${getApplicationRoute(app).join('/')}`
    }));
    this.visibleCampusApplications = this.isDev.pipe(
      map((isDev) => this.campusApplications.filter((app) => isListed(app, isDev))),
      shareReplay(1)
    );
    this.quickLinks = this.discoveryService.getQuickLinkApplications().map((app) => ({
      label: app.name,
      routerLink: getApplicationRoute(app)
    }));

    this.filteredApplications = combineLatest([this.searchControl.valueChanges.pipe(startWith('')), this.isDev]).pipe(
      debounceTime(100),
      map(([value, isDev]) => this._filterApplications(value || '', isDev)),
      shareReplay(1)
    );

    this.upcomingApplications = this.getUpcomingApplications();
  }

  public get allEvents(): InternalDiscoverApplication[] {
    // Every event, retired ones included, but not a map with `visible: false`: that is in no listing, this one included,
    // so the undated Move Out is not offered beside its three dated periods here either (#1704).
    return this.allEventApplications
      .filter((app) => isListed(app, true))
      .filter((app) => app.mapTypes.includes('campus') || app.mapTypes.includes('athletics'))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  public onApplicationSelect(app: DiscoverApplication | undefined): void {
    if (!app) return;

    if (app.source === 'external') {
      window.open((app as ExternalDiscoverApplication).location, '_blank');
    } else if (app.source === 'internal') {
      this.rt.navigate(getApplicationRoute(app as InternalDiscoverApplication));
    }
  }

  private getUpcomingApplications(): InternalDiscoverApplication[] {
    const now = Date.now();

    return (
      this.discoveryService
        .getVisibleInternalDiscoverApplications()
        // Each event's next date, counting today's: an event is on for its whole day (#1301).
        .map((app) => ({ app, next: nextEventDate(app.configuration?.eventDates, now) }))
        .filter((upcoming): upcoming is { app: InternalDiscoverApplication; next: number } => upcoming.next !== null)
        .sort((a, b) => a.next - b.next || a.app.name.localeCompare(b.app.name))
        .slice(0, 3)
        .map(({ app }) => app)
    );
  }

  private _filterApplications(value: string, isDev: boolean): DiscoverApplication[] {
    // The one listing rule on both environments (#1704): returning every map unfiltered on development offered maps
    // with `visible: false`, such as the undated Move Out, that production does not.
    const filtered = this.allApplications.filter((app) => app.source === 'external' || isListed(app, isDev));

    if (!value) {
      return filtered.slice(0, 10);
    }

    const filterValue = value.toLowerCase();

    return filtered.filter((app) => {
      const nameMatch = app.name.toLowerCase().includes(filterValue);
      const idMatch = app.id.toLowerCase().includes(filterValue);
      const keywordsMatch = app.keywords
        ? app.keywords.some((keyword) => keyword.toLowerCase().includes(filterValue))
        : false;
      return nameMatch || idMatch || keywordsMatch;
    });
  }
}
