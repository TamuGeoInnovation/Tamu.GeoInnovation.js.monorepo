// The definitions, their popups and the settings service import one another. Loading the service
// first is the order the application loads them in; starting from a definition finds a popup's base
// class still undefined.
import '../services/settings/event-settings.service';

import { AggiemapCustomMapConfiguration } from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';
import * as ConstructionMap from './construction-map.definitions';
import * as Dining from './dining.definitions';
import * as FootballParking from './football-parking.definitions';
import * as Tailgating from './tailgating.definitions';
import * as TailgatingKiosk from './tailgating-kiosk.definitions';

/**
 * The tailgating chain, exactly as it resolves (#4071).
 *
 * Four maps read one another before #4071: `tailgating` took the construction project's popup fields from the
 * construction map and the football season's dates and schedule link from football parking; `tailgating-kiosk` took
 * the buildings layer from dining and the tailgating map's whole layer set, configuration and link sources. Each now
 * declares its own.
 *
 * **The snapshot is written from the five files before any of that is unwound**, and every export each module
 * publishes is compared with it: the configurations, the options, the layer sources and their symbology, the popups,
 * the search sources and the layer references. A change here is a change to a map, not a tidy-up.
 *
 * `construction-map`, `dining` and `football-parking` are here because they are read *from*. Nothing in them should
 * move, and this is what proves it.
 */
describe.each([
  ['Tailgating', Tailgating],
  ['Tailgating kiosk', TailgatingKiosk],
  ['Dining', Dining],
  ['Construction map', ConstructionMap],
  ['Football parking', FootballParking]
])('%s', (_name, exports) => {
  it.each(Object.keys(exports).sort())('exports %s as it always has', (key) => {
    expect((exports as Record<string, unknown>)[key]).toMatchSnapshot();
  });

  // Every popup component is `{ load }` in the snapshots above, so they cannot tell one from another: a map that
  // swapped its popup would pass unseen. Home found this on #4070; this names them instead.
  it('opens the same popup on each layer', () => {
    const configurations = Object.values(exports).filter(
      (value): value is AggiemapCustomMapConfiguration =>
        typeof value === 'object' && value !== null && 'sources' in value
    );

    const popups = configurations.flatMap((configuration) =>
      (configuration.sources ?? []).map((source) => [
        (source as { id?: string }).id,
        Object.entries(EventPopups).find(
          ([, popup]) => popup === (source as { popupComponent?: unknown }).popupComponent
        )?.[0] ?? null
      ])
    );

    expect(popups).toMatchSnapshot();
  });
});
