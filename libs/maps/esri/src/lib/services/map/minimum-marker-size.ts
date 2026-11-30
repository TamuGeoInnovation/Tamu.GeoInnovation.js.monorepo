/**
 * A layer's renderer, as ArcGIS JSON, with every point marker drawn at least `minimum` points across, or `null` when
 * none is smaller (#2081).
 *
 * Only the size changes. The colour, the outline and its width, the shape and the renderer's classes stay as the service
 * or its portal item published them, so this is the smallest override there is: a marker too small to see is the one
 * thing it fixes. A marker already at least `minimum` is left exactly as it was, so once the service publishes a size
 * that can be seen, this does nothing and the override can come out.
 *
 * The symbols it knows are the two a feature service hands a point layer: a simple marker (`esriSMS`, its `size`), and a
 * CIM point symbol, whose marker layers are scaled together by one factor so that one drawn inside another keeps its
 * place. Anything else - a picture marker, a line, a fill - is left alone.
 */
export function rendererWithMinimumMarkerSize(renderer: unknown, minimum: number): unknown | null {
  if (!renderer || typeof renderer !== 'object' || !(minimum > 0)) {
    return null;
  }

  const copy = JSON.parse(JSON.stringify(renderer)) as RendererJson;
  let changed = false;

  const raise = (symbol: unknown): void => {
    changed = raiseSymbol(symbol, minimum) || changed;
  };

  raise(copy.symbol);
  raise(copy.defaultSymbol);
  (copy.uniqueValueInfos ?? []).forEach((info) => raise(info.symbol));
  (copy.classBreakInfos ?? []).forEach((info) => raise(info.symbol));

  return changed ? copy : null;
}

/**
 * How many points across a point symbol is drawn, as `rendererWithMinimumMarkerSize` reads it, or `null` for a symbol
 * that is not a point marker it knows. For a CIM point symbol, its largest marker layer.
 */
export function markerSizeOf(symbol: unknown): number | null {
  const s = symbol as SymbolJson | null | undefined;

  if (s?.type === 'esriSMS') {
    return typeof s.size === 'number' ? s.size : null;
  }

  const layers = cimMarkerLayers(s);
  const sizes = layers.map((layer) => layer.size).filter((size): size is number => typeof size === 'number');

  return sizes.length ? Math.max(...sizes) : null;
}

function raiseSymbol(symbol: unknown, minimum: number): boolean {
  const size = markerSizeOf(symbol);

  if (size === null || size >= minimum) {
    return false;
  }

  const s = symbol as SymbolJson;

  if (s.type === 'esriSMS') {
    s.size = minimum;

    return true;
  }

  const factor = minimum / size;

  cimMarkerLayers(s).forEach((layer) => {
    if (typeof layer.size === 'number') {
      layer.size = layer.size * factor;
    }
  });

  return true;
}

/** A CIM point symbol's marker layers, which are what carry its size. Empty for anything else. */
function cimMarkerLayers(symbol: SymbolJson | null | undefined): CimLayerJson[] {
  const point = symbol?.type === 'CIMSymbolReference' ? symbol.symbol : symbol;

  if (point?.type !== 'CIMPointSymbol') {
    return [];
  }

  return (point.symbolLayers ?? []).filter((layer) => /Marker$/.test(layer.type ?? ''));
}

interface CimLayerJson {
  type?: string;
  size?: number;
}

interface SymbolJson {
  type?: string;
  size?: number;
  symbol?: SymbolJson;
  symbolLayers?: CimLayerJson[];
}

interface RendererJson {
  symbol?: unknown;
  defaultSymbol?: unknown;
  uniqueValueInfos?: Array<{ symbol?: unknown }>;
  classBreakInfos?: Array<{ symbol?: unknown }>;
}
