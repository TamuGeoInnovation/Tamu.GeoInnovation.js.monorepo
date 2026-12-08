import { LayerSource } from '@tamu-gisc/common/types';

// The definitions, their popups and the settings service import one another. Loading the service first is the
// order the application loads them in; starting from a definition finds a popup's base class still undefined.
import '../services/settings/event-settings.service';

import { TS_MAIN_PARKING_LAYERS, TsMainParkingColdLayerSources } from './main-parking.definitions';

/**
 * Campus Main Parking draws RNS Spaces with the service's own labels (#4105).
 *
 * The layer used to be a FeatureLayer with 268 lines of hand-written `labelingInfo`, and the faults the
 * Transportation Services GIS team reported all followed from that: a text symbol has one `angle`, so the
 * classes chose between four fixed angles instead of each stall’s own rotation; most classes set
 * `deconflictionStrategy: 'none'`, so labels overlapped; and the catch-all classes had no
 * `Spc_Type2 <> 'Garage'` filter, so about 1,060 garage spaces were labelled on top of one another.
 *
 * The service’s labels are Maplex labels with Python label expressions, so its REST layer returns
 * `labelingInfo: null` and a FeatureLayer has nothing to inherit. Asking the server to draw the layer is the
 * only way to get them, and it is also what keeps them right: a change Transportation make in Pro appears when
 * they republish, with no change here.
 *
 * These tests are the guard on that. They cannot prove what the labels look like - only the before and after
 * images on the pull request do - but they fail the moment this map starts writing its own labels again.
 */
describe('Campus Main Parking: RNS Spaces is drawn by its service (#4105)', () => {
  const rns = TsMainParkingColdLayerSources.find((source) => source.id === TS_MAIN_PARKING_LAYERS.RNS_SPACES);

  it('is a map image layer on TS_Main sublayer 7, so the server draws it and its labels', () => {
    expect(rns).toBeDefined();
    expect(rns?.type).toBe('map-image');
    expect(rns?.url).toMatch(/\/TS_Main\/MapServer$/);

    const sublayers = (rns?.native as { sublayers?: Array<{ id: number; visible: boolean }> })?.sublayers;

    expect(sublayers).toHaveLength(1);
    expect(sublayers?.[0].id).toBe(7);
    expect(sublayers?.[0].visible).toBe(true);
  });

  it('writes no labels of its own anywhere on this map, so the service decides what is labelled', () => {
    const withLabels = TsMainParkingColdLayerSources.filter(
      (source: LayerSource) => (source.native as { labelingInfo?: unknown })?.labelingInfo !== undefined
    );

    expect(withLabels.map((source) => source.id)).toEqual([]);
  });

  it("is kept above the Parking Lots fill, because its labels are pixels in the server's image", () => {
    expect(rns?.drawAbove).toBe(TS_MAIN_PARKING_LAYERS.PARKING_LOTS);
  });

  it('is still listed as RNS Spaces, which is the name the smoke suite looks for', () => {
    expect(rns?.listMode).not.toBe('hide');
    expect(rns?.id).toBe('RNS Spaces');
  });
});
