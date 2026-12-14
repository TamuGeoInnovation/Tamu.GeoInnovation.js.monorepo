import { resolveFieldNameList, resolveQuotedFieldNames } from '@tamu-gisc/common/utils/database';

/**
 * The parts of a feature layer that carry a configured field name.
 */
export interface FieldNamedLayer {
  fields?: ReadonlyArray<{ name: string }> | null;
  definitionExpression?: string | null;
  outFields?: Array<string> | null;
  labelingInfo?: Array<{ labelExpressionInfo?: { expression?: string | null } | null }> | null;
}

/**
 * Resolves the field names a definition gave a loaded layer against the fields the layer reports, in place (#4143).
 *
 * The definitions name a joined field as production publishes it (`"GIS.TS.Lot_Use.Vendor_Lot" = 1`); the development
 * server reads the GIS2 geodatabase, which drops the database part, so on development the same filter selected nothing
 * and the map drew a legend with no lots. Resolved per layer, at load, rather than chosen by environment, because one
 * development build reads both servers at once (`READ_FROM_PRODUCTION_ON_DEVELOPMENT`).
 *
 * What it rewrites: the definitionExpression's and every label expression's double-quoted names, and outFields. A popup's
 * fields are resolved where the popup is built (`resolvePopupData`), against each feature's own attributes, so a popup
 * opened by a link gets them too. A name that cannot be resolved is left as it is (`resolveFieldName`).
 *
 * Returns whether anything changed, so a test can say so.
 */
export function resolveLayerFieldNames(layer: FieldNamedLayer): boolean {
  const fields = (layer.fields ?? []).map((field) => field.name);

  if (fields.length === 0) {
    return false;
  }

  let changed = false;

  if (layer.definitionExpression) {
    const resolved = resolveQuotedFieldNames(layer.definitionExpression, fields);

    if (resolved !== layer.definitionExpression) {
      layer.definitionExpression = resolved;
      changed = true;
    }
  }

  if (layer.outFields && layer.outFields.length > 0) {
    const resolved = resolveFieldNameList(layer.outFields, fields);

    if (resolved.some((name, i) => name !== layer.outFields?.[i])) {
      layer.outFields = resolved;
      changed = true;
    }
  }

  if (layer.labelingInfo && layer.labelingInfo.length > 0) {
    let labelsChanged = false;

    const labels = layer.labelingInfo.map((label) => {
      const expression = label.labelExpressionInfo?.expression;

      if (!expression) {
        return label;
      }

      const resolved = resolveQuotedFieldNames(expression, fields);

      if (resolved === expression) {
        return label;
      }

      labelsChanged = true;

      // A copy with the expression changed: an esri LabelClass is autocast from a plain object, and assigning the whole
      // array back is what makes the layer redraw its labels.
      const copy =
        typeof (label as { clone?: () => unknown }).clone === 'function'
          ? (label as { clone: () => typeof label }).clone()
          : { ...label };
      copy.labelExpressionInfo = { ...(copy.labelExpressionInfo ?? {}), expression: resolved };

      return copy;
    });

    if (labelsChanged) {
      layer.labelingInfo = labels;
      changed = true;
    }
  }

  return changed;
}
