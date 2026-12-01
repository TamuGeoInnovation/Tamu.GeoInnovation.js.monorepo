// The definitions, their popups and the settings service import one another. Loading the service
// first is the order the application loads them in; starting from a definition finds a popup's base
// class still undefined.
import '../services/settings/event-settings.service';

import { LayerSource } from '@tamu-gisc/common/types';

import { toSvgDataUri } from './common.definitions';
import { BeefCattleColdLayerSources, BEEF_CATTLE_LAYERS } from './beef-cattle-vendor.definitions';
import { FireSchoolColdLayerSources, FIRE_SCHOOL_LAYERS } from './fire-school.definitions';
import { GamesOfTexasColdLayerSources, GAMES_OF_TEXAS_LAYERS } from './games-of-texas.definitions';

describe('toSvgDataUri', () => {
  it('encodes an SVG as a data URI', () => {
    expect(toSvgDataUri("<svg a='1'/>")).toBe("data:image/svg+xml;charset=UTF-8,%3Csvg%20a%3D'1'%2F%3E");
  });
});

/**
 * Three maps draw the same red backward-diagonal hatch swatch, and since #4073 each declares its own copy:
 * a map's definition is the record of what that map is, so it states its own values (#4067).
 *
 * This is the drift guard for the one thing sharing them protected against. It is not idle: Games of Texas's
 * copy had already drifted to a heavier stroke before #2601 gathered the three into one constant. Comparing
 * the three with each other, rather than with a constant they all read, is what proves they still match.
 *
 * A difference here is not necessarily a fault - a map may be meant to look different. It means somebody
 * changed one of the three and the other two should be looked at.
 */
describe('the red hatch swatch, in the three maps that draw it', () => {
  const legendOf = (sources: LayerSource[], id: string) => sources.find((s) => s.id === id)?.legend;

  it('is the same in all three', () => {
    const [beefCattle, fireSchool, gamesOfTexas] = [
      legendOf(BeefCattleColdLayerSources, BEEF_CATTLE_LAYERS.NO_PARKING_ZONES),
      legendOf(FireSchoolColdLayerSources, FIRE_SCHOOL_LAYERS.ROAD_CLOSURES),
      legendOf(GamesOfTexasColdLayerSources, GAMES_OF_TEXAS_LAYERS.ROAD_CLOSURES)
    ];

    expect(beefCattle).toBeDefined();
    expect(fireSchool).toStrictEqual(beefCattle);
    expect(gamesOfTexas).toStrictEqual(beefCattle);
  });

  it('is a 22 by 22 drawn swatch, because ArcGIS emits none for a hatch fill', () => {
    const swatch = legendOf(BeefCattleColdLayerSources, BEEF_CATTLE_LAYERS.NO_PARKING_ZONES);

    expect(swatch).toMatchObject({ mode: 'custom-src', width: 22, height: 22 });
    expect(swatch?.src).toContain('data:image/svg+xml');
  });
});
