import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Observable, pipe, Subject } from 'rxjs';
import { switchMap, takeUntil, map } from 'rxjs/operators';

import { EsriMapService, MapServiceInstance, viewEvent } from '@tamu-gisc/maps/esri';
import { TripPlannerService, TripResult, TripPoint } from '@tamu-gisc/maps/feature/trip-planner';
import { DragService, UIDragState } from '@tamu-gisc/ui-kits/ngx/interactions/draggable';
import { TripPlannerModePickerMobileComponent } from '@tamu-gisc/maps/feature/trip-planner/components';
import { AsyncPipe } from '@angular/common';

import esri = __esri;

@Component({
  selector: 'tamu-gisc-trip-planner-top',
  templateUrl: './trip-planner-top.component.html',
  styleUrls: ['./trip-planner-top.component.scss'],
  imports: [AsyncPipe, TripPlannerModePickerMobileComponent]
})
export class TripPlannerTopComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private tripPlanner = inject(TripPlannerService);
  private mapService = inject(EsriMapService);
  private dragService = inject(DragService);

  /**
   * Animation trigger.
   *
   * Determines whether the component will slide up whenever the trip directions are dragged past a certain threshold.
   */
  public readonly hide = signal(false);

  /**
   * Animation trigger override.
   *
   * Determines whether the component will side up regardless of any preset drag thresholds.
   */
  public hideOverride = false;

  private _destroy$: Subject<boolean> = new Subject();

  /**
   * Stores result from trip result subscription.
   *
   * Used to populate dumb input boxes with correct number of stops and their names in UI.
   */
  public stops: Observable<TripPoint[]>;

  public result: TripResult;

  public dragStates: UIDragState[];

  // TODO: There are a lot of internal subscriptions in here. Make more reactive.
  public ngOnInit(): void {
    this.stops = this.tripPlanner.Stops;

    this.tripPlanner.currentResult$.pipe(takeUntil(this._destroy$)).subscribe((result) => {
      this.result = result;

      // In the event that the route is cleared and the top is hidden, bring it back down.
      if (this.result && this.result.result === undefined) {
        this.hide.set(false);
        this.hideOverride = false;
      }
    });

    this.dragService.states.pipe(takeUntil(this._destroy$)).subscribe((states) => {
      this.hide.set(states.some((state) => state.dragPercentage > 25));
      this.hideOverride = this.hide();
    });

    // Slides component in/out of view if there is a trip drawn on the map.
    // This allows the user to maximize the amount of map real estate on their screen
    this.mapService.store
      .pipe(
        map((instances) => {
          return instances.view;
        }),
        this.$immediateClickHandler(),
        takeUntil(this._destroy$)
      )
      .subscribe(() => {
        if (this.result && this.result.isFulfilled && !this.result.isError) {
          // Set the override value
          this.hideOverride = !this.hideOverride;
          this.hide.set(this.hideOverride);
        }
      });
  }

  public ngOnDestroy(): void {
    this._destroy$.next(undefined);
    this._destroy$.complete();
  }

  /**
   * Navigates to the search route, which renders the omnisearch component for one trip stop.
   *
   * The stop's index goes in the address, so omnisearch knows which trip point a picked result fills.
   *
   * **Relative, and one level up, not three** (#4212). This component is the `''` child of `trip`, so its route's
   * address is `<map>/m/trip` and `..` is `<map>/m`, where the `search/:id` route is. `../../../search` popped past
   * the root to `/search/<index>`, which no route matches, so the `**` route redirected to the map - a visitor
   * tapping either endpoint's search box was thrown onto the plain map and its ordinary search, with the trip lost.
   * It had been that way since the 2022 restructuring (#176) and was only reachable once the trip planner went to
   * production (#2819).
   *
   * It stays relative so that each map's own search route is used: the phone layout's routes belong to every map,
   * not only the main one (#2997).
   */
  public summonOmnisearch(index) {
    this.router.navigate(['../search', index], { relativeTo: this.route });
  }

  /**
   * If back action is pressed, return to the base route map route which will de-render the trip planner component.
   */
  public returnBaseRoute() {
    this.tripPlanner.clearAll();
    this.router.navigate(['/']);
  }

  private $immediateClickHandler() {
    return pipe(
      switchMap((view: MapServiceInstance['view']) => viewEvent<esri.ViewImmediateClickEvent>(view, 'immediate-click'))
    );
  }
}
