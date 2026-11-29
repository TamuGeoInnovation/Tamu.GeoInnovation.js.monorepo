import { Component, OnInit, inject } from '@angular/core';
import { Observable, pipe, from, merge } from 'rxjs';
import { filter, map, pluck, shareReplay, switchMap } from 'rxjs/operators';

import {
  EsriMapService,
  EsriModuleProviderService,
  MAP_KEYBOARD_NAVIGATION_KEYS,
  MapServiceInstance,
  toGeographic,
  viewEvent
} from '@tamu-gisc/maps/esri';

import { AsyncPipe } from '@angular/common';
import { ClipboardCopyDirective } from '@tamu-gisc/ui-kits/ngx/interactions/clipboard';

import esri = __esri;

@Component({
  selector: 'tamu-gisc-click-coordinates',
  templateUrl: './click-coordinates.component.html',
  styleUrls: ['./click-coordinates.component.scss'],
  imports: [ClipboardCopyDirective, AsyncPipe]
})
export class ClickCoordinatesComponent implements OnInit {
  private mapService = inject(EsriMapService);
  private mp = inject(EsriModuleProviderService);

  public coords: Observable<ClickCoordinates>;
  public coordText: Observable<string>;
  public copying: Observable<boolean>;

  public ngOnInit(): void {
    this.coords = this.mapService.store.pipe(pluck('view'), this.$pointHandler(), shareReplay());

    this.coordText = this.coords.pipe(
      map((coords) => {
        return `${coords.latitude}, ${coords.longitude}`;
      })
    );
  }

  /**
   * The point whose coordinates show: where the map was clicked, or, for a visitor moving the map with the keyboard, its
   * centre once it has stopped moving (#3969). The centre is the point the keyboard viewfinder lists buildings around,
   * and these are the same keys it answers. Without the second, the box only ever showed after a mouse click.
   */
  private $pointHandler() {
    return pipe(
      switchMap((view: MapServiceInstance['view']) => {
        const clicked = viewEvent<esri.ViewImmediateClickEvent>(view, 'immediate-click').pipe(
          map((event) => event.mapPoint)
        );
        const centred = viewEvent<esri.ViewKeyUpEvent>(view, 'key-up').pipe(
          filter((event) => MAP_KEYBOARD_NAVIGATION_KEYS.includes(event.key)),
          switchMap(() => from(this._whenStationary(view))),
          map(() => view.center)
        );

        // Projected to latitude and longitude, which a view in a projected reference does not give (#1875).
        return merge(clicked, centred).pipe(
          switchMap((point) => from(toGeographic(point))),
          map(({ latitude, longitude }) => {
            return {
              latitude: latitude.toFixed(5),
              longitude: longitude.toFixed(5)
            };
          })
        );
      })
    );
  }

  /** Resolves once the view has finished the pan or zoom a key started. */
  private async _whenStationary(view: MapServiceInstance['view']): Promise<void> {
    const [reactiveUtils] = (await this.mp.require(['reactiveUtils'])) as [esri.reactiveUtils];

    await reactiveUtils.whenOnce(() => view.stationary);
  }
}

interface ClickCoordinates {
  latitude: string;
  longitude: string;
}
