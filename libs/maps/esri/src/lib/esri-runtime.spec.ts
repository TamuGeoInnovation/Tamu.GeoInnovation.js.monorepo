import * as fs from 'fs';
import * as path from 'path';

import { ESRI_RUNTIME_VERSION } from './esri-runtime';

/**
 * `ESRI_RUNTIME_VERSION` names the ArcGIS release the maps load from Esri's CDN, and
 * `esri-map.component.scss` imports that release's stylesheet by the same version. Both are written by hand, and
 * `package.json` is what actually decides which version the bundle contains, so the three can disagree silently.
 *
 * They did. A Dependabot upgrade moved `@arcgis/core` from 5.2.9 to 5.2.13 and left the other two at 5.2.9, so
 * the bundle ran 5.2.13 while the theme stylesheet was fetched from 5.2.9 (#4267). Nothing caught it, through two
 * upgrades: `test/smoke/aggiemap/esri-runtime.spec.ts` checks the deployed site against this constant, and the
 * stylesheet requests what this constant says, so the two agreed with each other and neither was compared against
 * `package.json`.
 *
 * That is what these tests are for. They are unit tests rather than smoke tests on purpose: they need no
 * environment and no deploy, so they fail on the pull request that moves `@arcgis/core` rather than after it has
 * merged.
 */

const REPO_ROOT = path.join(__dirname, '..', '..', '..', '..', '..');
const PACKAGE_JSON = path.join(REPO_ROOT, 'package.json');
const STYLESHEET = path.join(__dirname, 'components', 'esri-map', 'esri-map.component.scss');

/** The CDN prefix both the stylesheet and the deployed site load from. */
const CDN = 'https://js.arcgis.com/';

/**
 * The version `package.json` installs, with a range marker removed, so `~5.2.13` and `5.2.13` both read as
 * `5.2.13`. Deliberately not a regular expression: this repository's Bash tool drops a level of backslashes, and
 * a corrupted escape in a version check would be invisible.
 */
function installedVersion(): string {
  const manifest = JSON.parse(fs.readFileSync(PACKAGE_JSON, 'utf8')) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  const declared = manifest.dependencies?.['@arcgis/core'] ?? manifest.devDependencies?.['@arcgis/core'];

  if (!declared) {
    throw new Error('package.json declares no @arcgis/core, so there is no version for the runtime to match');
  }

  return declared.startsWith('^') || declared.startsWith('~') ? declared.slice(1) : declared;
}

describe('the ArcGIS runtime version', () => {
  it('is the version package.json installs', () => {
    const installed = installedVersion();

    expect(
      ESRI_RUNTIME_VERSION,
      `ESRI_RUNTIME_VERSION is ${ESRI_RUNTIME_VERSION} and package.json installs ${installed}. The maps would load ` +
        `the runtime and its assets from two different releases. Change the constant, the stylesheet's @import in ` +
        `esri-map.component.scss and package.json together, as esri-runtime.ts says.`
    ).toBe(installed);
  });

  it("is the version the map component's stylesheet imports", () => {
    const stylesheet = fs.readFileSync(STYLESHEET, 'utf8');

    // Every CDN reference in the stylesheet has to name this version. Checked by splitting rather than by
    // matching, so a second @import added later cannot slip past on a pattern that only finds the first.
    const referenced = stylesheet
      .split(CDN)
      .slice(1)
      .map((rest) => rest.split('/')[0]);

    expect(
      referenced.length,
      `esri-map.component.scss imports nothing from ${CDN}, so nothing pins its version`
    ).toBeGreaterThan(0);

    for (const version of referenced) {
      expect(
        version,
        `esri-map.component.scss loads ${CDN}${version}/… while ESRI_RUNTIME_VERSION is ${ESRI_RUNTIME_VERSION}. ` +
          `The stylesheet cannot read the constant, so this one is kept in step by this test and nothing else.`
      ).toBe(ESRI_RUNTIME_VERSION);
    }
  });
});
