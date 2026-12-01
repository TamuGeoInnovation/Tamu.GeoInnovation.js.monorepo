// The definitions, their popups and the settings service import one another. Loading the service
// first is the order the application loads them in; starting from a definition finds a popup's base
// class still undefined.
import '../services/settings/event-settings.service';

import { AggiemapCustomMapConfiguration } from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';
import { BaseballParkingTs } from './baseball-parking.definitions';
import { CrossCountryParkingTs } from './cross-country-parking.definitions';
import { IndoorTrackParkingTs } from './indoor-track-parking.definitions';
import { MensBasketball_Ts } from './mens-basketball.definitions';
import { NcaaVolleyballTs } from './ncaa-volleyball.definitions';
import { OutdoorTrackParkingTs } from './outdoor-track-parking.definitions';
import { SoccerParkingTs } from './soccer-parking.definitions';
import { SoftballParkingTs } from './softball-parking.definitions';
import { SwimmingParkingTs } from './swimming-parking.definitions';
import { TennisParkingTs } from './tennis-parking.definitions';
import { VolleyballParkingTs } from './volleyball-parking.definitions';
import { WomensBasketball_Ts } from './womens-basketball.definitions';

/**
 * The twelve athletics maps, exactly as they resolve (#4073).
 *
 * The snapshot was written while one function built their layers, before each map declared its own. A popup component is
 * `{ load }` to a snapshot, whichever it is, so each is replaced by its name. A change here is a change to a map, not a
 * tidy-up.
 */
it.each<[string, AggiemapCustomMapConfiguration]>([
  ['Baseball', BaseballParkingTs],
  ['Cross Country', CrossCountryParkingTs],
  ['Indoor Track', IndoorTrackParkingTs],
  ["Men's Basketball", MensBasketball_Ts],
  ['NCAA Volleyball', NcaaVolleyballTs],
  ['Outdoor Track', OutdoorTrackParkingTs],
  ['Soccer', SoccerParkingTs],
  ['Softball', SoftballParkingTs],
  ['Swimming', SwimmingParkingTs],
  ['Tennis', TennisParkingTs],
  ['Volleyball', VolleyballParkingTs],
  ["Women's Basketball", WomensBasketball_Ts]
])('%s resolves as it always has', (_name, map) => {
  const named = (source: object) =>
    Object.fromEntries(
      Object.entries(source).map(([key, value]) => [
        key,
        Object.entries(EventPopups).find(([, popup]) => popup === value)?.[0] ?? value
      ])
    );

  expect({ ...map, sources: map.sources.map(named) }).toMatchSnapshot();
});
