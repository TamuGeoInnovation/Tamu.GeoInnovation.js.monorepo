import { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { waitForMapReady } from './map-probe';

/**
 * Every athletics icon is drawn in its image's own shape, not squashed (#2492).
 *
 * The athletics services' picture markers declare a square size (25 x 25, 23 x 23, 28 x 28, 20 x 20) for images that
 * are taller than wide (58 x 73, 60 x 73, 32 x 40), so ArcGIS squashed each one by about a fifth. The services are the
 * GIS team's to republish; until they are, the maps keep each icon's declared height and take its width from its image.
 *
 * This asks the map what it draws: for every picture marker in each icon layer's renderer, the size it is drawn at, and
 * its image's own size, read by loading the symbol's image in the page. A service republished with the right size passes
 * as it is, so this outlives the override.
 */

// Baseball, Indoor Track and Men's Basketball are not here: their services declare the same square sizes, but each map
// draws those icons from its portal item, whose CIM picture markers give a height with scaleX 1, so each image keeps its
// ratio (read on 29 November 2026). These six draw the services' own picture markers on production. Where one draws a CIM
// symbol of that kind instead, as Women's Basketball does on dev, it has nothing to squash and passes (#4089).
const ICON_LAYERS: Array<{ route: string; layerId: string }> = [
  { route: '/parking/outdoor-track-parking', layerId: 'outdoor-track-parking-accessible-parking' },
  { route: '/parking/soccer-parking', layerId: 'soccer-parking-accessible-parking' },
  { route: '/parking/softball-parking', layerId: 'softball-parking-accessible-parking' },
  { route: '/parking/swimming-parking', layerId: 'swimming-parking-accessible-parking' },
  { route: '/parking/volleyball-parking', layerId: 'volleyball-parking-accessible-parking' },
  { route: '/events/womens-basketball', layerId: 'womens-basketball-accessible-parking' }
];

/** How far a drawn ratio may be from its image's: a width rounded to a tenth of a point is well within this. */
const TOLERANCE = 0.03;

interface Marker {
  drawn: string;
  image: string;
  drawnRatio: number;
  imageRatio: number;
}

/** How many CIM symbols the layer draws that keep their image's ratio: all their picture markers have scaleX 1. */
async function cimSymbols(page: Page, layerId: string): Promise<number> {
  return await page.evaluate((id) => {
    type Symbol = { type: string; data?: { symbol?: { symbolLayers?: Array<{ type: string; scaleX?: number }> } } };
    type Renderer = { symbol?: Symbol; defaultSymbol?: Symbol; uniqueValueInfos?: Array<{ symbol?: Symbol }> };
    type View = { map: { allLayers: { find(fn: (l: { id: string }) => boolean): { renderer?: Renderer } | undefined } } };
    const view = (document.querySelector('arcgis-map') as unknown as { view?: View } | null)?.view;
    const r = view?.map.allLayers.find((l) => l.id === id)?.renderer;
    const symbols = [r?.symbol, r?.defaultSymbol, ...(r?.uniqueValueInfos ?? []).map((i) => i.symbol)];

    return symbols.filter((s) => {
      const icons = (s?.data?.symbol?.symbolLayers ?? []).filter((l) => l.type === 'CIMPictureMarker');

      return s?.type === 'cim' && icons.length > 0 && icons.every((icon) => icon.scaleX === 1);
    }).length;
  }, layerId);
}

/** The layer's picture markers as the map draws them, with their images' own sizes; null until it has a renderer. */
async function markers(page: Page, layerId: string): Promise<Marker[] | null> {
  return await page.evaluate(async (id) => {
    type Symbol = { type: string; url?: string; width: number; height: number };
    type Renderer = { symbol?: Symbol; defaultSymbol?: Symbol; uniqueValueInfos?: Array<{ symbol?: Symbol }> };
    type View = { map: { allLayers: { find(fn: (l: { id: string }) => boolean): { renderer?: Renderer } | undefined } } };
    const view = (document.querySelector('arcgis-map') as unknown as { view?: View } | null)?.view;
    const r = view?.map.allLayers.find((l) => l.id === id)?.renderer;

    if (!r) {
      return null;
    }

    const symbols = [r.symbol, r.defaultSymbol, ...(r.uniqueValueInfos ?? []).map((i) => i.symbol)].filter(
      (s): s is Symbol => s?.type === 'picture-marker' && !!s.url
    );
    const size = (url: string) =>
      new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => resolve({ w: 0, h: 0 });
        img.src = url;
      });

    return await Promise.all(
      symbols.map(async (s) => {
        const { w, h } = await size(s.url as string);

        return {
          drawn: `${s.width} x ${s.height}`,
          image: `${w} x ${h}`,
          drawnRatio: s.width / s.height,
          imageRatio: w / h
        };
      })
    );
  }, layerId);
}

test.describe('athletics icons keep their shape (#2492)', () => {
  for (const { route, layerId } of ICON_LAYERS) {
    test(`${route}: ${layerId} draws each icon in its image's shape`, async ({ page }) => {
      test.setTimeout(180_000);
      await blockAnalytics(page);
      await page.goto(route);
      await waitForMapReady(page, `the map on ${route} never finished loading`);

      await expect
        .poll(async () => ((await markers(page, layerId))?.length ?? 0) + (await cimSymbols(page, layerId)), {
          message: `${layerId} on ${route} draws no picture markers, and no CIM symbol that keeps its image's ratio`,
          timeout: 60_000,
          intervals: [1_000]
        })
        .toBeGreaterThan(0);

      const drawn = (await markers(page, layerId)) ?? [];

      if (drawn.length === 0) {
        test.info().annotations.push({
          type: 'CIM symbols',
          description: `${layerId} draws ${await cimSymbols(page, layerId)} CIM symbol(s) at scaleX 1 and no picture markers, so nothing to squash (#4089)`
        });
      }

      const squashed = drawn
        .filter((m) => Math.abs(m.drawnRatio - m.imageRatio) > TOLERANCE)
        .map((m) => `drawn ${m.drawn} for a ${m.image} image`);

      expect(squashed, `${layerId} on ${route} squashes its icons`).toEqual([]);
    });
  }
});
