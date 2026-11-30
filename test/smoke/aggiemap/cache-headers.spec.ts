import * as fs from 'fs';
import * as path from 'path';

import { expect, test } from './fixtures';
import { smokeBaseUrl } from './gis-hosts';

/**
 * What the server tells a browser it may keep (#1600).
 *
 * AggieMap's JavaScript and CSS carry a content hash in their names - `main-ALWI4YUM.js` - so a file at a
 * given name never changes its contents and could be kept for a year. Measured on production on
 * 30 November 2026, both the main bundle and the stylesheet were served with **no `Cache-Control` at all**,
 * only an `ETag` and a `Last-Modified`, so a returning visitor's browser re-checked every one of them on
 * every visit: a round trip per file before anything could be drawn.
 *
 * `index.html` is the opposite case. It must be re-checked every visit, or a release is deployed and nobody
 * receives it until their cache expires.
 *
 * The fix is in `apps/aggiemap-angular/src/web.config`, so this check can only pass once a build carrying
 * that file has been deployed. Until then the environment holds `allowedMissingCacheHeaders`, naming the
 * issue, exactly as the other known failures in `environments.json` do - and this check then asserts the
 * headers are still missing, so the allowance cannot outlive the fix: the day the headers appear, the
 * allowance fails and has to be removed.
 *
 * The compression half of #1600 is not checkable from here. IIS sends the first request for a file
 * uncompressed until it has been asked for twice in ten seconds, and the setting that changes that is
 * locked at the server, so it is a maintainer's command rather than anything in this repository.
 */

const BASE_URL = smokeBaseUrl();

/** A year, which is as long as a hashed file ever needs. */
const HASHED = /^public, max-age=31536000, immutable$/;

interface Environment {
  baseUrl: string;
  allowedMissingCacheHeaders?: string;
}

function environment(): Environment | undefined {
  const environments = JSON.parse(fs.readFileSync(path.join(__dirname, 'environments.json'), 'utf8')) as Record<
    string,
    Environment
  >;

  return Object.values(environments).find((env) => env.baseUrl.replace(/\/$/, '') === BASE_URL);
}

/**
 * The dev server serves these files itself and is not IIS, so `web.config` never runs there. A local run
 * can say nothing about caching headers either way, so it says nothing rather than failing.
 */
function servedByIis(): boolean {
  const { hostname } = new URL(BASE_URL);

  return hostname !== 'localhost' && hostname !== '127.0.0.1';
}

test.describe('what the server lets a browser keep', () => {
  test('a hashed asset may be kept for a year, and index.html may not be kept at all', async ({ request }) => {
    test.skip(!servedByIis(), `${BASE_URL} is the dev server, not IIS, so web.config does not run there`);

    const page = await request.get(`${BASE_URL}/index.html`);

    expect(page.ok(), `${BASE_URL}/index.html did not answer`).toBe(true);

    const html = await page.text();
    // Read the hash out of the page rather than hard-coding one: it changes with every build.
    const hashed = /(?:src|href)="\/?((?:main|styles|chunk)-[A-Z0-9]{8,}\.(?:js|css))"/.exec(html);

    expect(hashed, 'index.html referenced no hashed .js or .css file, so there is nothing to check').not.toBeNull();

    const asset = await request.get(`${BASE_URL}/${(hashed as RegExpExecArray)[1]}`);

    expect(asset.ok(), `${(hashed as RegExpExecArray)[1]} did not answer`).toBe(true);

    const assetCacheControl = asset.headers()['cache-control'];
    const pageCacheControl = page.headers()['cache-control'];
    const allowance = environment()?.allowedMissingCacheHeaders;

    if (allowance !== undefined) {
      // The allowance exists to keep a known failure visible, not to hide a fix. If the headers have
      // arrived, this is what says so.
      expect(
        assetCacheControl ?? pageCacheControl,
        `${BASE_URL} holds allowedMissingCacheHeaders (${allowance}), but the server now sends ` +
          `Cache-Control (asset: ${assetCacheControl ?? 'none'}, index.html: ${pageCacheControl ?? 'none'}). ` +
          `The fix is deployed: remove the allowance from environments.json so this check starts enforcing it.`
      ).toBeUndefined();

      return;
    }

    expect(
      assetCacheControl ?? 'none',
      `${(hashed as RegExpExecArray)[1]} is named by its content hash, so it can never change and should be ` +
        `kept for a year, but the server sent Cache-Control: ${assetCacheControl ?? 'none'} (#1600)`
    ).toMatch(HASHED);

    expect(
      pageCacheControl ?? 'none',
      `index.html must be re-checked every visit or a release reaches nobody, but the server sent ` +
        `Cache-Control: ${pageCacheControl ?? 'none'} (#1600)`
    ).toContain('no-cache');
  });
});
