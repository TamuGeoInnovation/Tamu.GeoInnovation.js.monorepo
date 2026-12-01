// The definitions, their popups and the settings service import one another. Loading the service
// first is the order the application loads them in; starting from a definition finds a popup's base
// class still undefined.
import '../services/settings/event-settings.service';

import { AggiemapCustomMapConfiguration } from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';
import * as BeefCattleVendor from './beef-cattle-vendor.definitions';
import * as Dining from './dining.definitions';
import * as FireSchool from './fire-school.definitions';
import * as FishCamp from './fish-camp.definitions';
import * as FootballParking from './football-parking.definitions';
import * as GamesOfTexas from './games-of-texas.definitions';
import * as HsGraduation from './hs-graduation.definitions';
import * as MoveIn from './move-in.definitions';
import * as PhysEngineeringFestival from './phys-engineering-festival.definitions';
import * as TCamp from './t-camp.definitions';
import * as Tailgating from './tailgating.definitions';
import * as VendorParking from './vendor-parking.definitions';

/**
 * The twelve maps that take a symbol, a legend, a popup or a set of layer properties from
 * `common.definitions.ts` or from `@tamu-gisc/aggiemap/ngx/common`, exactly as they resolve (#4073).
 *
 * Each now declares its own: `RED_HATCH_LEGEND`'s hatch, `commonSymbols`' two arrows, `arrowLineSymbol`'s
 * arrowhead, `markdownPopup`'s two lines and `commonLayerProps`' five settings. The shared popup **component**
 * stays where it is - one Angular file - and each map points at it; what moves is the map saying so.
 *
 * **The snapshot is written from the twelve files before any of that is unwound**, and every export each module
 * publishes is compared with it. A change here is a change to a map, not a tidy-up.
 */
describe.each([
  ['Beef Cattle Vendor', BeefCattleVendor],
  ['Dining', Dining],
  ['Fire School', FireSchool],
  ['Fish Camp', FishCamp],
  ['Football Parking', FootballParking],
  ['Games of Texas', GamesOfTexas],
  ['High School Graduation', HsGraduation],
  ['Move-In', MoveIn],
  ['Physics and Engineering Festival', PhysEngineeringFestival],
  ['T-Camp', TCamp],
  ['Tailgating', Tailgating],
  ['Vendor Parking', VendorParking]
])('%s', (_name, exports) => {
  it.each(Object.keys(exports).sort())('exports %s as it always has', (key) => {
    expect((exports as Record<string, unknown>)[key]).toMatchSnapshot();
  });

  // Every popup component is `{ load }` in the snapshots above, so they cannot tell one from another: a map that
  // swapped its popup would pass unseen. The home machine found this on #4070, and it matters most here, where
  // `markdownPopup` - which supplies the component - is the thing being taken apart.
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
