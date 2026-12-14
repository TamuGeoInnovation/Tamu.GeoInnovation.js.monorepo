import { FieldNamedLayer, resolveLayerFieldNames } from './layer-field-names';

/**
 * Vendor Parking's lot layer on each server, 8 December 2026 (#4143): the fields a definition names, as development's
 * GIS2 geodatabase and production's old one publish them, with the two other tables' `LotName` and `OBJECTID` that make a
 * last-part match ambiguous.
 */
const named = (names: string[]) => names.map((name) => ({ name }));

const development = named([
  'TS.ParkingLots.OBJECTID',
  'TS.ParkingLots.LotName',
  'TS.ParkingLots.Name',
  'TS.ParkingLots.LotType',
  'TS.Lot_Use.OBJECTID',
  'TS.Lot_Use.LotName',
  'TS.Lot_Use.Vendor_Lot',
  'TS.Lot_Notes.OBJECTID',
  'TS.Lot_Notes.VendorN'
]);

const production = named([
  'GIS.TS.ParkingLots.OBJECTID',
  'GIS.TS.ParkingLots.LotName',
  'GIS.TS.ParkingLots.Name',
  'GIS.TS.Lot_Use.OBJECTID',
  'GIS.TS.Lot_Use.LotName',
  'GIS.TS.Lot_Use.Vendor_Lot',
  'GIS.TS.Lot_Notes.OBJECTID',
  'GIS.TS.Lot_Notes.VendorN'
]);

// vendor-parking.definitions.ts, VENDOR_PARKING_LOTS.
const vendorLots = `"GIS.TS.Lot_Use.Vendor_Lot" = 1 AND "GIS.TS.ParkingLots.LotType" IN ('Street', 'Surface')`;

describe('resolveLayerFieldNames (#4143)', () => {
  it("rewrites a definition's definitionExpression against a GIS2 layer's fields", () => {
    const layer: FieldNamedLayer = { fields: development, definitionExpression: vendorLots };

    expect(resolveLayerFieldNames(layer)).toBe(true);
    expect(layer.definitionExpression).toBe(
      `"TS.Lot_Use.Vendor_Lot" = 1 AND "TS.ParkingLots.LotType" IN ('Street', 'Surface')`
    );
  });

  it('rewrites it the same when the layer loaded on the answer that leaves LotType out, as dev gives half the time', () => {
    const layer: FieldNamedLayer = {
      fields: development.filter((field) => field.name !== 'TS.ParkingLots.LotType'),
      definitionExpression: vendorLots
    };

    expect(resolveLayerFieldNames(layer)).toBe(true);
    expect(layer.definitionExpression).toBe(
      `"TS.Lot_Use.Vendor_Lot" = 1 AND "TS.ParkingLots.LotType" IN ('Street', 'Surface')`
    );
  });

  it("leaves it as it is on production's layer, and on a name production does not publish (#1981)", () => {
    const layer: FieldNamedLayer = { fields: production, definitionExpression: vendorLots };

    expect(resolveLayerFieldNames(layer)).toBe(false);
    expect(layer.definitionExpression).toBe(vendorLots);
  });

  it('rewrites a label expression and outFields, and leaves * alone', () => {
    // night-weekend.definitions.ts labels its lots this way.
    const layer: FieldNamedLayer = {
      fields: development,
      outFields: ['GIS.TS.ParkingLots.Name', 'GIS.TS.Lot_Notes.VendorN'],
      labelingInfo: [{ labelExpressionInfo: { expression: `$feature["GIS.TS.ParkingLots.Name"]` } }]
    };

    expect(resolveLayerFieldNames(layer)).toBe(true);
    expect(layer.outFields).toEqual(['TS.ParkingLots.Name', 'TS.Lot_Notes.VendorN']);
    expect(layer.labelingInfo?.[0].labelExpressionInfo?.expression).toBe(`$feature["TS.ParkingLots.Name"]`);

    const all: FieldNamedLayer = { fields: development, outFields: ['*'] };

    expect(resolveLayerFieldNames(all)).toBe(false);
    expect(all.outFields).toEqual(['*']);
  });

  it('never chooses between tables that share the last part of a name', () => {
    const layer: FieldNamedLayer = { fields: development, definitionExpression: `"LotName" = 'Lot 47' AND "OBJECTID" > 0` };

    expect(resolveLayerFieldNames(layer)).toBe(false);
    expect(layer.definitionExpression).toBe(`"LotName" = 'Lot 47' AND "OBJECTID" > 0`);
  });

  it('does nothing to a layer that reports no fields', () => {
    const layer: FieldNamedLayer = { fields: [], definitionExpression: vendorLots };

    expect(resolveLayerFieldNames(layer)).toBe(false);
    expect(layer.definitionExpression).toBe(vendorLots);
  });
});
