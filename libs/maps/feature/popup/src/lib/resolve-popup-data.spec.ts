import { resolvePopupData } from './resolve-popup-data';

import esri = __esri;

/**
 * A `format: 'date'` field is a calendar date, stored by the service as midnight UTC (#3551). Formatted as an instant in
 * College Station, midnight UTC is 6 PM the day before, so every Construction map date read a day early. These run in
 * Central time (vitest.config.mts), where that happened.
 */
describe("resolvePopupData's dates (#3551)", () => {
  // ARFF Station on the Construction service, objectid 35375, as it was on 25 November 2026.
  const arff = { attributes: { startdate: 1735689600000, enddate: 1798675200000 } } as unknown as esri.Graphic;
  const fields = {
    startDate: { field: 'startdate', format: 'date' as const },
    endDate: { field: 'enddate', format: 'date' as const }
  };

  it('runs in Central time, where the fault shows', () => {
    expect(new Date(1735689600000).getDate()).toBe(31);
  });

  it('shows a date stored as midnight UTC as that calendar date', () => {
    expect(resolvePopupData(arff, fields, 'independent')).toEqual({
      startDate: 'January 1, 2025',
      endDate: 'December 31, 2026'
    });
  });

  it('leaves an empty or unreadable value as it is', () => {
    const odd = { attributes: { startdate: null, enddate: 'not a date' } } as unknown as esri.Graphic;

    expect(resolvePopupData(odd, fields, 'independent')).toEqual({ startDate: null, endDate: 'not a date' });
  });
});

/**
 * A definition names a joined field as production publishes it, `GIS.TS.ParkingLots.Name`. The development server reads
 * the GIS2 geodatabase since 7 December 2026, which drops the database part, so a lot's attributes arrive as
 * `TS.ParkingLots.Name` and the popup showed nothing (#4143). A popup opened by a `?feature=` link reads the source's
 * popupData rather than the layer's, so the name is resolved here, against the feature's own attributes.
 */
describe("resolvePopupData's field names (#4143)", () => {
  // Vendor Parking's popupData, and a development lot as GIS2 returns it.
  const vendorPopupData = {
    name: { field: 'GIS.TS.ParkingLots.Name', collapsed: true },
    description: { field: 'GIS.TS.Lot_Notes.VendorN', collapsed: true }
  };

  const lot = (attributes: Record<string, unknown>) => ({ attributes }) as unknown as esri.Graphic;

  it('reads a GIS2 lot by the name GIS2 publishes', () => {
    const development = lot({ 'TS.ParkingLots.Name': 'Lot 47', 'TS.Lot_Notes.VendorN': 'Vendor permits only' });

    expect(resolvePopupData(development, vendorPopupData, 'independent')).toEqual({
      name: 'Lot 47',
      description: 'Vendor permits only'
    });
  });

  it('reads a production lot by the name the definition gives', () => {
    const production = lot({ 'GIS.TS.ParkingLots.Name': 'Lot 47', 'GIS.TS.Lot_Notes.VendorN': 'Vendor permits only' });

    expect(resolvePopupData(production, vendorPopupData, 'independent')).toEqual({
      name: 'Lot 47',
      description: 'Vendor permits only'
    });
  });

  it('never reads one table for another where several share the last part of a name', () => {
    const shared = lot({ 'TS.ParkingLots.LotName': 'Lot 47', 'TS.Lot_Use.LotName': 'a different table' });

    expect(
      resolvePopupData(shared, { name: { field: 'GIS.TS.ParkingLots.LotName', collapsed: true } }, 'independent')
    ).toEqual({
      name: 'Lot 47'
    });
    expect(resolvePopupData(shared, { name: { field: 'LotName', collapsed: true } }, 'independent')).toEqual({
      name: undefined
    });
  });
});
