import { Component, OnInit, OnDestroy, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { map, mapTo, shareReplay, switchMap, takeUntil, withLatestFrom } from 'rxjs/operators';

import { TemplateRenderer } from '@tamu-gisc/common/utils/string';
import { EnvironmentService } from '@tamu-gisc/common/ngx/environment';
import {
  EsriModuleProviderService,
  MAP_KEYBOARD_NAVIGATION_KEYS,
  MapServiceInstance,
  EsriMapService,
  viewEvent
} from '@tamu-gisc/maps/esri';
import { NgClass, AsyncPipe } from '@angular/common';

import esri = __esri;

@Component({
  selector: 'tamu-gisc-map-viewfinder',
  templateUrl: './viewfinder.component.html',
  styleUrls: ['./viewfinder.component.scss'],
  imports: [NgClass, AsyncPipe]
})
export class MapViewfinderComponent implements OnInit, OnDestroy {
  private mp = inject(EsriModuleProviderService);
  private mapService = inject(EsriMapService);
  private environment = inject(EnvironmentService);

  /**
   * Valid layer source ID which features will be focused.
   *
   * Referenced layer id must be that of a feature layer.
   */
  public readonly layer = input<string>(undefined);

  /**
   * Display template for listed focused features.
   */
  public readonly template = input<string>(undefined);

  /**
   * The template for a feature `template` cannot name, because a field it reads is empty on that feature (#3986). A
   * feature neither can name is listed as "Unnamed", so a visitor never reads a template.
   */
  public readonly fallbackTemplate = input<string | undefined>(undefined);

  /**
   * Determines the maximum number of features that will display in the
   * list of focused features.
   *
   * Defaults to the maximum of 10 features.
   */
  public readonly listLimit = input(9);

  /**
   * Store for selected features within the viewfinder. Used in template to render list.
   */
  public readonly viewFinderFeatures = signal<IViewfinderResult[]>(undefined);

  /**
   * Determines when the view finder is visible.
   */
  public $accessibleNavigation: Subject<boolean> = new Subject();

  private $mapView: Observable<MapServiceInstance['view']>;

  /**
   * Map view DOM reference
   */
  private _mapViewEl: HTMLDivElement;

  /**
   * Viewfinder DOM reference.
   */
  private readonly _viewfinder = viewChild<ElementRef>('viewfinder');

  private _$destroy: Subject<boolean> = new Subject();

  public ngOnInit() {
    const sources = this.environment.value('LayerSources');

    const source = sources.find((s) => s.id === this.layer());

    // Isolate the map view for easier access
    this.$mapView = this.mapService.store.pipe(
      map((instances) => instances.view),
      shareReplay()
    );

    // Setup the key up event handler on the view with resubscription on view swap
    this.$mapView
      .pipe(
        switchMap((view) => viewEvent<esri.ViewKeyUpEvent>(view, 'key-up').pipe(withLatestFrom(this.$mapView))),
        takeUntil(this._$destroy)
      )
      .subscribe(([event, view]) => {
        const viewContainer = view.container;

        // Catch a select few keys to query buildings feature layer
        if (MAP_KEYBOARD_NAVIGATION_KEYS.includes(event.key)) {
          this.$accessibleNavigation.next(true);

          // Set timeout required to allow the state variables to reflect in the UI.
          // Else, the feature intersection calculation does not work as there is no pause for rendering
          // in the event loop until the next event cycle
          setTimeout(() => {
            const viewfinder = this._viewfinder().nativeElement;

            // Get vertices coordinates of the on-screen viewfinder
            const screenCoords = [
              [
                viewfinder.offsetLeft - viewfinder.offsetWidth / 2,
                viewfinder.offsetTop - viewfinder.offsetHeight / 2 - viewContainer.offsetTop
              ], // First vertex
              [
                viewfinder.offsetLeft + viewfinder.offsetWidth / 2,
                viewfinder.offsetTop - viewfinder.offsetHeight / 2 - viewContainer.offsetTop
              ],
              [
                viewfinder.offsetLeft + viewfinder.offsetWidth / 2,
                viewfinder.offsetTop + viewfinder.offsetHeight / 2 - viewContainer.offsetTop
              ],
              [
                viewfinder.offsetLeft - viewfinder.offsetWidth / 2,
                viewfinder.offsetTop + viewfinder.offsetHeight / 2 - viewContainer.offsetTop
              ],
              [
                viewfinder.offsetLeft - viewfinder.offsetWidth / 2,
                viewfinder.offsetTop - viewfinder.offsetHeight / 2 - viewContainer.offsetTop
              ] // Closing vertex, same as first
            ];

            // Transform screen point coordinates to map point coordinates, in the view's own spatial reference.
            // Not longitude and latitude, which Esri leaves null in a projected reference such as dev's
            // campus basemap (#1875).
            const mapCoords: number[][] = screenCoords.map((point) => {
              const coord = view.toMap({
                x: point[0],
                y: point[1]
              });

              return [coord.x, coord.y];
            });

            // Use module provider to get polygon class object
            this.mp.require(['Polygon']).then(([Polygon]: [typeof esri.Polygon]) => {
              // Create a polygon that will be used to query the feature layer to get intersecting features
              const polygon = new Polygon({
                rings: [mapCoords],
                spatialReference: view.spatialReference
              });

              this.mapService.findLayerOrCreateFromSource(source).then((layer: esri.FeatureLayer) => {
                layer
                  .queryFeatures({
                    geometry: polygon,
                    returnGeometry: true,
                    outFields: ['*']
                  })
                  .then((features) => {
                    // Limit viewfinder results by the first 5 returned.
                    this.viewFinderFeatures.set(
                      features.features.slice(0, this.listLimit()).map((f): IViewfinderResult => {
                        return {
                          display: this.nameOf(f),
                          graphic: f
                        };
                      })
                    );
                  });
              });
            });
          }, 0);
        }

        // If viewfinder has features, and a number selection is made.
        const found = this.viewFinderFeatures();

        if (found && found.length > 0 && ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].includes(event.key)) {
          if (found[parseInt(event.key, 10) - 1]) {
            // Clear the results layer

            this.mapService.selectFeatures({
              graphics: [found[parseInt(event.key, 10) - 1].graphic.clone()],
              shouldShowPopup: true
            });
          }
        }
      });

    this.$mapView
      .pipe(
        switchMap((view) => viewEvent<esri.ViewClickEvent>(view, 'click')),
        mapTo(false),
        takeUntil(this._$destroy)
      )
      .subscribe(this.$accessibleNavigation);
  }

  public ngOnDestroy() {
    this._$destroy.next(undefined);
    this._$destroy.complete();
  }

  /**
   * A feature's name in the list: `template`, filled from the feature, or `fallbackTemplate` where a field `template`
   * reads is empty, or "Unnamed". A template with an empty field used to be listed as it was written, braces and all
   * (#3986): 1,021 of the campus service's 1,987 buildings have no `bldgname`.
   */
  public nameOf(feature: esri.Graphic): string {
    // Stands in for an empty field, so a template that could not be filled is told apart from one that was.
    const empty = '\u0000';

    for (const template of [this.template(), this.fallbackTemplate()]) {
      if (!template) {
        continue;
      }

      const name = new TemplateRenderer({ template, lookup: feature, options: { nullishReplacement: empty } }).render();

      if (name !== undefined && !name.includes(empty) && name.trim() !== '') {
        return name;
      }
    }

    return 'Unnamed';
  }
}

interface IViewfinderResult {
  display: string;
  graphic: esri.Graphic;
}
