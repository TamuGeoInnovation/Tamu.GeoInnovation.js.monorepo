import { markerSizeOf, rendererWithMinimumMarkerSize } from './minimum-marker-size';

/**
 * #2081: Points of Interest's portal item draws a CIM circle 4 points across, and its service a simple marker of 4
 * points, so the layer is near invisible. Only the size is raised; everything else is the owner's.
 */
describe('rendererWithMinimumMarkerSize', () => {
  /** The service's renderer, as `Points_of_Interest_view/FeatureServer/0` published it on 30 November 2026. */
  const service = {
    type: 'simple',
    symbol: {
      type: 'esriSMS',
      style: 'esriSMSCircle',
      color: [175, 45, 123, 255],
      size: 4,
      outline: { color: [0, 0, 0, 255], width: 0.7 }
    }
  };

  /** Its portal item's renderer, the one the map draws, cut to what matters here. */
  const portal = {
    type: 'simple',
    symbol: {
      type: 'CIMSymbolReference',
      symbol: {
        type: 'CIMPointSymbol',
        symbolLayers: [
          {
            type: 'CIMVectorMarker',
            size: 4,
            frame: { xmin: -2, ymin: -2, xmax: 2, ymax: 2 },
            markerGraphics: [
              {
                type: 'CIMMarkerGraphic',
                symbol: {
                  type: 'CIMPolygonSymbol',
                  symbolLayers: [
                    { type: 'CIMSolidStroke', width: 0.7, color: [0, 0, 0, 255] },
                    { type: 'CIMSolidFill', color: [176, 46, 124, 255] }
                  ]
                }
              }
            ]
          }
        ]
      }
    }
  };

  it("raises a simple marker's size and keeps its colour, outline and shape", () => {
    const raised = rendererWithMinimumMarkerSize(service, 10) as typeof service;

    expect(raised.symbol.size).toBe(10);
    expect({ ...raised.symbol, size: 4 }).toEqual(service.symbol);
    expect(service.symbol.size).toBe(4);
  });

  it("raises a CIM point symbol's marker and keeps its fill, its outline's width and its frame", () => {
    const raised = rendererWithMinimumMarkerSize(portal, 10) as typeof portal;
    const marker = raised.symbol.symbol.symbolLayers[0];

    expect(marker.size).toBe(10);
    expect(marker.frame).toEqual(portal.symbol.symbol.symbolLayers[0].frame);
    expect(marker.markerGraphics).toEqual(portal.symbol.symbol.symbolLayers[0].markerGraphics);
    expect(markerSizeOf(raised.symbol)).toBe(10);
  });

  it('scales the marker layers of one CIM symbol together, so one inside another keeps its place', () => {
    const twoLayers = {
      type: 'simple',
      symbol: {
        type: 'CIMPointSymbol',
        symbolLayers: [{ type: 'CIMVectorMarker', size: 2 }, { type: 'CIMVectorMarker', size: 4 }, { type: 'CIMSolidFill' }]
      }
    };
    const raised = rendererWithMinimumMarkerSize(twoLayers, 12) as typeof twoLayers;

    expect(raised.symbol.symbolLayers.map((layer) => (layer as { size?: number }).size)).toEqual([6, 12, undefined]);
  });

  it("raises every class's symbol, and the default, in a unique-value or class-breaks renderer", () => {
    const small = { type: 'esriSMS', size: 3 };
    const unique = rendererWithMinimumMarkerSize(
      {
        type: 'uniqueValue',
        uniqueValueInfos: [{ symbol: small }, { symbol: { type: 'esriSMS', size: 14 } }],
        defaultSymbol: small
      },
      10
    ) as { uniqueValueInfos: { symbol: { size: number } }[]; defaultSymbol: { size: number } };
    const breaks = rendererWithMinimumMarkerSize({ type: 'classBreaks', classBreakInfos: [{ symbol: small }] }, 10) as {
      classBreakInfos: { symbol: { size: number } }[];
    };

    expect(unique.uniqueValueInfos.map((info) => info.symbol.size)).toEqual([10, 14]);
    expect(unique.defaultSymbol.size).toBe(10);
    expect(breaks.classBreakInfos[0].symbol.size).toBe(10);
  });

  it('is null, changing nothing, once every marker is at least the minimum: the service has been fixed', () => {
    expect(rendererWithMinimumMarkerSize({ ...service, symbol: { ...service.symbol, size: 12 } }, 10)).toBeNull();
    expect(rendererWithMinimumMarkerSize(service, 4)).toBeNull();
  });

  it('leaves anything that is not a point marker alone', () => {
    expect(
      rendererWithMinimumMarkerSize({ type: 'simple', symbol: { type: 'esriPMS', width: 3, height: 3 } }, 10)
    ).toBeNull();
    expect(rendererWithMinimumMarkerSize({ type: 'simple', symbol: { type: 'esriSFS' } }, 10)).toBeNull();
    expect(rendererWithMinimumMarkerSize(null, 10)).toBeNull();
    expect(rendererWithMinimumMarkerSize(service, 0)).toBeNull();
  });
});
