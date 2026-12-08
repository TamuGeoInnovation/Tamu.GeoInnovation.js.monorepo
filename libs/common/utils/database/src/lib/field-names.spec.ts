import { resolveFieldName, resolveFieldNameList, resolveQuotedFieldNames } from './field-names';
import { DEVELOPMENT_VENDOR_PARKING_FIELDS, PRODUCTION_VENDOR_PARKING_FIELDS } from './vendor-parking-fields.fixture';

// The 49-field answer development's VendorParking/0 gives half the time: the same list without LotType.
const DEVELOPMENT_VENDOR_PARKING_FIELDS_WITHOUT_LOT_TYPE = DEVELOPMENT_VENDOR_PARKING_FIELDS.filter(
  (field) => field !== 'TS.ParkingLots.LotType'
);

/**
 * The development server reads the GIS2 geodatabase since 7 December 2026, which names a joined field without the
 * database part: `TS.Lot_Use.Vendor_Lot`, where production still has `GIS.TS.Lot_Use.Vendor_Lot`. The definitions name
 * the old form, and one development build reads both servers at once (`READ_FROM_PRODUCTION_ON_DEVELOPMENT`), so the
 * name is resolved against each layer's own fields rather than chosen by environment (#4143).
 */
describe('resolveFieldName (#4143)', () => {
  it('resolves an old database-qualified name to the name GIS2 publishes', () => {
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'GIS.TS.Lot_Use.Vendor_Lot')).toBe('TS.Lot_Use.Vendor_Lot');
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'GIS.TS.ParkingLots.Name')).toBe('TS.ParkingLots.Name');
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'GIS.TS.Lot_Notes.VendorN')).toBe('TS.Lot_Notes.VendorN');
  });

  it('leaves the name as it is against production, which still publishes it', () => {
    expect(resolveFieldName(PRODUCTION_VENDOR_PARKING_FIELDS, 'GIS.TS.Lot_Use.Vendor_Lot')).toBe(
      'GIS.TS.Lot_Use.Vendor_Lot'
    );
    expect(resolveFieldName(PRODUCTION_VENDOR_PARKING_FIELDS, 'GIS.TS.ParkingLots.Name')).toBe('GIS.TS.ParkingLots.Name');
  });

  it('resolves the other way too, so the same configuration survives production moving to GIS2', () => {
    expect(resolveFieldName(PRODUCTION_VENDOR_PARKING_FIELDS, 'TS.Lot_Use.Vendor_Lot')).toBe('GIS.TS.Lot_Use.Vendor_Lot');
  });

  // Development's VendorParking/0 answered with 50 fields in 6 of 12 requests and with 49, without LotType, in the other
  // 6, while a query on LotType worked every time. A name the list leaves out would otherwise keep its old prefix, and the
  // vendor filter would fail on every page load that got the shorter list.
  it("rewrites a name the layer leaves out of its list to its table's published prefix, because dev lists LotType only half the time", () => {
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS_WITHOUT_LOT_TYPE, 'GIS.TS.ParkingLots.LotType')).toBe(
      'TS.ParkingLots.LotType'
    );
    // So a name in no list at all is rewritten too: the table is what decides, not whether the field is listed.
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'GIS.TS.Lot_Notes.UnpublishedN')).toBe(
      'TS.Lot_Notes.UnpublishedN'
    );
    // Production does not list LotType at all (#1981), and its table prefix is the configured one, so nothing changes.
    expect(resolveFieldName(PRODUCTION_VENDOR_PARKING_FIELDS, 'GIS.TS.ParkingLots.LotType')).toBe(
      'GIS.TS.ParkingLots.LotType'
    );
  });

  it('never rewrites a prefix across tables, or when the layer publishes the table under two prefixes', () => {
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'GIS.TS.NoSuchTable.LotType')).toBe(
      'GIS.TS.NoSuchTable.LotType'
    );
    expect(resolveFieldName(['TS.ParkingLots.Name', 'OTHER.ParkingLots.Name2'], 'GIS.TS.ParkingLots.LotType')).toBe(
      'GIS.TS.ParkingLots.LotType'
    );
  });

  // Three tables of one joined layer each have an OBJECTID, and two a LotName. Matched on the last part alone, whichever
  // the field list yields first would win: one lot's notes shown under another lot's name, and nothing erroring.
  it('never picks between fields that share a last part', () => {
    expect(DEVELOPMENT_VENDOR_PARKING_FIELDS.filter((f) => f.endsWith('.OBJECTID'))).toHaveLength(3);
    expect(DEVELOPMENT_VENDOR_PARKING_FIELDS.filter((f) => f.endsWith('.LotName'))).toHaveLength(2);

    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'OBJECTID')).toBe('OBJECTID');
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'LotName')).toBe('LotName');
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'GIS.TS.SomeOtherTable.LotName')).toBe(
      'GIS.TS.SomeOtherTable.LotName'
    );
  });

  it('resolves to the one table the configured name names, where several share its last part', () => {
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'GIS.TS.Lot_Use.LotName')).toBe('TS.Lot_Use.LotName');
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'GIS.TS.ParkingLots.OBJECTID')).toBe(
      'TS.ParkingLots.OBJECTID'
    );
  });

  it('leaves a name the layer publishes exactly, and a bare one-part name, as they are', () => {
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'TS.ParkingLots.Name')).toBe('TS.ParkingLots.Name');
    expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, 'Spc_Type')).toBe('Spc_Type');
  });

  it('leaves the name as it is when the field list is unknown', () => {
    expect(resolveFieldName([], 'GIS.TS.Lot_Use.Vendor_Lot')).toBe('GIS.TS.Lot_Use.Vendor_Lot');
    expect(resolveFieldName(undefined, 'GIS.TS.Lot_Use.Vendor_Lot')).toBe('GIS.TS.Lot_Use.Vendor_Lot');
  });
});

describe('resolveQuotedFieldNames (#4143)', () => {
  // vendor-parking.definitions.ts, VENDOR_PLUS_ONLY_LOTS.
  const vendorPlusOnly = `"GIS.TS.Lot_Use.Vendor_Lot" = 1 AND "GIS.TS.ParkingLots.LotType" IN ('Garage Visitor')`;

  it("rewrites a definition's definitionExpression against GIS2's fields", () => {
    expect(resolveQuotedFieldNames(vendorPlusOnly, DEVELOPMENT_VENDOR_PARKING_FIELDS)).toBe(
      `"TS.Lot_Use.Vendor_Lot" = 1 AND "TS.ParkingLots.LotType" IN ('Garage Visitor')`
    );
  });

  it('rewrites it the same against the shorter list dev answers with half the time', () => {
    expect(resolveQuotedFieldNames(vendorPlusOnly, DEVELOPMENT_VENDOR_PARKING_FIELDS_WITHOUT_LOT_TYPE)).toBe(
      `"TS.Lot_Use.Vendor_Lot" = 1 AND "TS.ParkingLots.LotType" IN ('Garage Visitor')`
    );
  });

  it('leaves it as it is against production', () => {
    expect(resolveQuotedFieldNames(vendorPlusOnly, PRODUCTION_VENDOR_PARKING_FIELDS)).toBe(vendorPlusOnly);
  });

  it('touches only double-quoted names, never a quoted value or an unquoted name', () => {
    expect(
      resolveQuotedFieldNames(
        `Spc_Type = 'GIS.TS.Lot_Use.Vendor_Lot' AND "GIS.TS.Lot_Use.Vendor_Lot" = 1`,
        DEVELOPMENT_VENDOR_PARKING_FIELDS
      )
    ).toBe(`Spc_Type = 'GIS.TS.Lot_Use.Vendor_Lot' AND "TS.Lot_Use.Vendor_Lot" = 1`);
  });

  it('rewrites the field an Arcade label expression names', () => {
    // night-weekend.definitions.ts labels its lots this way.
    expect(resolveQuotedFieldNames(`$feature["GIS.TS.ParkingLots.Name"]`, DEVELOPMENT_VENDOR_PARKING_FIELDS)).toBe(
      `$feature["TS.ParkingLots.Name"]`
    );
  });
});

describe('resolveFieldNameList (#4143)', () => {
  it('resolves each name of an outFields list, however it is spaced', () => {
    expect(
      resolveFieldNameList(
        `GIS.TS.ParkingLots.Name,
          GIS.TS.Lot_Notes.VendorN`,
        DEVELOPMENT_VENDOR_PARKING_FIELDS
      )
    ).toBe('TS.ParkingLots.Name,TS.Lot_Notes.VendorN');
  });

  it('leaves * and an array of names it cannot resolve as they are', () => {
    expect(resolveFieldNameList('*', DEVELOPMENT_VENDOR_PARKING_FIELDS)).toBe('*');
    expect(resolveFieldNameList(['*'], DEVELOPMENT_VENDOR_PARKING_FIELDS)).toEqual(['*']);
    expect(resolveFieldNameList(['GIS.TS.Lot_Use.Vendor_Lot', 'Nowhere'], DEVELOPMENT_VENDOR_PARKING_FIELDS)).toEqual([
      'TS.Lot_Use.Vendor_Lot',
      'Nowhere'
    ]);
  });
});
