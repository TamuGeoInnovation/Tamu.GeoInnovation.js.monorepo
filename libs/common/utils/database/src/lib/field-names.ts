/**
 * The name a layer actually publishes for a configured field name (#4143).
 *
 * A joined layer names its fields by table, and since 7 December 2026 the two servers disagree on how: production
 * reads the old geodatabase and publishes `GIS.TS.Lot_Use.Vendor_Lot`; development reads GIS2, which drops the database
 * part, and publishes `TS.Lot_Use.Vendor_Lot`. One development build reads both servers at once
 * (`READ_FROM_PRODUCTION_ON_DEVELOPMENT`), so a name cannot be chosen by environment; it is resolved against the fields
 * of the layer it is sent to, and the same configuration works on both.
 *
 * - A name the layer publishes exactly is returned as it is.
 * - Otherwise the name is matched on its **last two parts**, table and field (`Lot_Use.Vendor_Lot`), and returned as the
 *   layer names it - but only when exactly one field matches.
 * - When no field matches, the name's **table prefix** is rewritten, if the layer's other fields of that table are all
 *   published under exactly one prefix: `GIS.TS.ParkingLots.LotType` becomes `TS.ParkingLots.LotType` when the layer's
 *   `ParkingLots` fields are all `TS.ParkingLots.*`. Development's `VendorParking/0` lists `LotType` in only half
 *   of its answers, while answering a query on it every time, so a layer that loaded on the shorter list kept the old
 *   name, its filter failed, and it drew no lots on about half of page loads. The rewrite stays inside the name's own
 *   table, and a table published under two prefixes is not rewritten.
 * - Anything else is returned **unchanged**: a one-part name, a table the layer does not publish, a list it does not
 *   know, and above all a name that matches more than one field. One of these layers carries three `OBJECTID`s and two
 *   `LotName`s from different tables, and picking one would show one lot's notes under another's name with nothing
 *   erroring. An unresolved name fails the way it did before; a wrong guess fails silently.
 */
export function resolveFieldName(fields: ReadonlyArray<string> | null | undefined, name: string): string {
  if (!fields || fields.length === 0 || fields.includes(name)) {
    return name;
  }

  const parts = name.split('.');

  if (parts.length < 2) {
    return name;
  }

  const tail = tableAndField(name);
  const matches = fields.filter((field) => field.split('.').length >= 2 && tableAndField(field) === tail);

  if (matches.length === 1) {
    return matches[0];
  }

  if (matches.length > 1) {
    return name;
  }

  return withPublishedTablePrefix(fields, parts);
}

/**
 * A name none of whose fields matched, with its table prefix replaced by the one prefix the layer publishes that table
 * under, or unchanged when the layer publishes the table under none or several.
 */
function withPublishedTablePrefix(fields: ReadonlyArray<string>, parts: Array<string>): string {
  const table = parts[parts.length - 2].toLowerCase();
  const prefixes = new Set(
    fields
      .map((field) => field.split('.'))
      .filter((fieldParts) => fieldParts.length >= 2 && fieldParts[fieldParts.length - 2].toLowerCase() === table)
      .map((fieldParts) => fieldParts.slice(0, -1).join('.'))
  );

  if (prefixes.size !== 1) {
    return parts.join('.');
  }

  const [prefix] = prefixes;

  return `${prefix}.${parts[parts.length - 1]}`;
}

/**
 * Every double-quoted name in a where clause or an Arcade expression, resolved against a layer's fields.
 *
 * Only `"..."` tokens are touched: that is how the definitions write a joined field (`"GIS.TS.Lot_Use.Vendor_Lot" = 1`),
 * and how Arcade names one (`$feature["GIS.TS.ParkingLots.Name"]`). A value in single quotes and an unquoted name are
 * left alone. This does not parse SQL.
 */
export function resolveQuotedFieldNames(expression: string, fields: ReadonlyArray<string> | null | undefined): string {
  return expression.replace(/"([^"]+)"/g, (token, name: string) => `"${resolveFieldName(fields, name)}"`);
}

/**
 * An `outFields` value with each name resolved: a comma-separated string, as the search sources write one, or an array,
 * as a layer holds one. `*` stays `*`.
 */
export function resolveFieldNameList(outFields: string, fields: ReadonlyArray<string> | null | undefined): string;
export function resolveFieldNameList(
  outFields: Array<string>,
  fields: ReadonlyArray<string> | null | undefined
): Array<string>;
export function resolveFieldNameList(
  outFields: string | Array<string>,
  fields: ReadonlyArray<string> | null | undefined
): string | Array<string> {
  if (Array.isArray(outFields)) {
    return outFields.map((name) => resolveFieldName(fields, name));
  }

  if (outFields.trim() === '*') {
    return outFields;
  }

  return outFields
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name.length > 0)
    .map((name) => resolveFieldName(fields, name))
    .join(',');
}

function tableAndField(name: string): string {
  return name.split('.').slice(-2).join('.').toLowerCase();
}
