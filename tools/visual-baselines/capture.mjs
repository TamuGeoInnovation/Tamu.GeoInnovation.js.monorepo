/**
 * Captures a complete set of map screenshots for one environment (#1500).
 *
 * Every map AggieMap lists, plus every builder destination the inventory records, at two viewports,
 * written under a directory named for the environment and the build it ran against. A change like
 * #1497 - where the symbology of every drawn map may move at once - cannot be reviewed from two
 * screenshots. The only honest way to see what moved is a complete before and after.
 *
 *   node tools/visual-baselines/capture.mjs --env production --out /c/TAMU/visual-baselines
 *   node tools/visual-baselines/capture.mjs --env local --routes-only
 *   node tools/visual-baselines/capture.mjs --env development --as production
 *
 * `--as production` opens every page with `?as=production` (#1722), so a development host uses
 * production's GIS services and hides its development-only features, and the set can be compared with
 * production's own without every gap in the dev GIS server showing as a difference (#1885). The control
 * a development host shows while acting as production is hidden, since production has none. Such a set
 * is kept apart, under `<env>-as-production/`.
 *
 * `--env` names an entry in test/smoke/aggiemap/environments.json, so the addresses and the
 * development/production gating are the same ones every other check reads. Nothing is hard-coded.
 *
 * The run **resumes**: a shot already on disk is skipped, so an interrupted crawl costs only what it
 * had not reached. That matters at this size - the first full builder crawl took two hours.
 *
 * Output is keyed by environment and **release**, so an environment keeps one set per release and the
 * same release can be compared across environments:
 *
 *   <out>/<env>/<release>/manifest.json    what ran, against what, when (US Central)
 *   <out>/<env>/<release>/desktop/<slug>.png
 *   <out>/<env>/<release>/phone/<slug>.png
 *
 * The release is the tag recording which commit an environment serves - `prod-2026-10-06-2`,
 * `dev-2026-10-06-4` - from `--release`, or the newest tag for that environment's prefix. A tag is a
 * claim, so the manifest also records the **bundle hash actually served**, which is what proves it.
 * Re-capturing a release whose bundle has changed is refused: either the tag is wrong or the
 * environment moved under it, and both matter more than the capture.
 *
 * Baselines live outside the repository by default (`<repo>/../visual-baselines`). A full set runs to
 * hundreds of megabytes per release, which is not what git is for.
 *
 * `--app gisday` captures the GIS Day site the same way (#1980): every public page reachable from its
 * home page, as full pages, at the same two viewports, under `<out>/gisday-<env>/<release>/`. Its
 * environments are in test/e2e/gisday/environments.json. GIS Day has no release tags yet (#1525), so
 * pass the image tag production runs as `--release` (for example `sha-0f69d3b`); without it a set is
 * named for the bundle it served.
 *
 *   node tools/visual-baselines/capture.mjs --app gisday --env production --release sha-0f69d3b
 *   node tools/visual-baselines/capture.mjs --app gisday --env local
 *
 * `--signed-in <file>` (GIS Day, local only) signs in first, as the test admin the development Auth0
 * tenant gives the local site (#1623, #1998), and captures the pages behind the sign-in instead: each
 * admin section's list, its add form and the first entry's edit form, the account pages, and a session
 * as a signed-in visitor sees it. The file is auth0-dev.local.env (TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD),
 * written by scripts/gisday-auth0-dev.ps1 outside the repository; nothing from it is printed. Such a set
 * is kept apart, under `gisday-<env>-signed-in/`. Auth0 asks a localhost app for permission on most
 * sign-ins, so the "Authorize App" screen is accepted for the test account each time.
 *
 *   node tools/visual-baselines/capture.mjs --app gisday --env local --signed-in /auth/auth0-dev.local.env
 */

import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { execFileSync } from 'child_process';

import { commitFields, releaseCommit, releaseLine } from './release-commit.mjs';
import { centralNow } from './central.mjs';
import { matchesOnly, slugFor } from './slug.mjs';
import { whyNotRendered } from './rendered.mjs';
import { drawnFor } from './drawn.mjs';

const arg = (name, fallback) => {
  const i = process.argv.indexOf('--' + name);

  return i === -1 ? fallback : process.argv[i + 1];
};

const flag = (name) => process.argv.includes('--' + name);

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
/** `aggiemap` (the default) or `gisday` (#1980). */
const app = arg('app', 'aggiemap');

if (app !== 'aggiemap' && app !== 'gisday') {
  console.error('--app takes "aggiemap" or "gisday".');
  process.exit(2);
}

const gisday = app === 'gisday';
/** The element the app draws itself into: a page without it, or with it empty, is not the app (#1936). */
const appRoot = gisday ? 'tamu-gisc-root' : 'tamu-gisc-aggiemap-app-root';
/** GIS Day, local only: the auth0-dev.local.env to sign in with, for the pages behind the sign-in (#1998). */
const signedInFile = arg('signed-in', '');

if (signedInFile && (!gisday || !['local', 'local-production'].includes(arg('env', 'production')))) {
  console.error('--signed-in is for --app gisday on a local environment only: it signs in to the development tenant.');
  process.exit(2);
}
const envName = arg('env', 'production');
const outRoot = arg('out', process.env.AGGIEMAP_BASELINES || path.join(REPO, '..', 'visual-baselines'));
/** The release this environment is serving; defaults to the newest tag for its prefix. */
const releaseArg = arg('release', '');
const force = flag('force');
const routesOnly = flag('routes-only');
/**
 * A retake of a few pages (#2841), kept under `<kind>-recheck/` so it is never taken for a release: the
 * clean-up keeps such sets apart, and the poller neither compares them nor compares a release with them.
 */
const recheck = flag('recheck');
/**
 * Comma-separated routes; only these are captured. For asking a narrow question. A part matches a route
 * whole, or its file name exactly, or - ending in `*` - every route beginning with it: `--only /map`
 * captures `/map` alone, `--only /parking/*` captures the parking maps (#3927).
 */
const only = (arg('only', '') || '')
  .split(',')
  .map((part) => part.trim())
  .filter(Boolean);
const concurrency = Number(arg('concurrency', '3'));
/** `production` to capture a development host as production renders it (#1885); empty otherwise. */
const actingAs = arg('as', '');

if (actingAs !== '' && actingAs !== 'production') {
  console.error('--as takes only "production".');
  process.exit(2);
}

/** The address of a route, carrying `?as=production` when the set is captured as production. */
const addressOf = (route) => baseUrl + route + (actingAs ? (route.includes('?') ? '&' : '?') + 'as=' + actingAs : '');

/** Hides the "acting as production" control, which production itself does not have. */
const HIDE_ACTING_AS = () => {
  const style = document.createElement('style');

  style.textContent = 'tamu-gisc-acting-as-production { display: none !important; }';
  document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
};

const environmentsFile = gisday ? 'test/e2e/gisday/environments.json' : 'test/smoke/aggiemap/environments.json';
const environments = JSON.parse(fs.readFileSync(path.join(REPO, environmentsFile), 'utf8'));
const environment = environments[envName];

if (!environment) {
  console.error('Unknown environment "' + envName + '". Known: ' + Object.keys(environments).join(', '));
  process.exit(2);
}

const baseUrl = (process.env.AGGIEMAP_SMOKE_BASE_URL || environment.baseUrl).replace(/\/$/, '');

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 }
};

/**
 * Which build this environment is serving.
 *
 * The build banner prints unsubstituted placeholders on dev and production, because token
 * substitution runs only in the Dockerfile and those are served by IIS (#1306), so it cannot identify
 * a build. The bundle's content hash can: it changes when, and only when, the built code changes.
 */
async function buildIdentity(page) {
  const html = await page.evaluate(async () => {
    const response = await fetch('/', { cache: 'no-store' });

    return response.text();
  });

  const bundles = [...new Set([...html.matchAll(/main[.-][A-Za-z0-9]+\.js/g)].map((m) => m[0]))];

  return bundles[0] || 'unknown-build';
}

/**
 * Which release this environment is serving.
 *
 * The tag is how this repository records the commit a build came from (`scripts/tag-build.sh`), so it
 * is the name a baseline should carry: it is shared between machines, it outlives the capture, and it
 * is what somebody says when they ask what Construction looked like in a given release.
 *
 * Nothing in the browser proves an environment is serving a tag, so the bundle hash is recorded
 * beside it. That way the claim and the fingerprint can disagree out loud.
 */
function resolveRelease(fallbackBundle) {
  if (releaseArg) {
    return releaseArg;
  }

  // GIS Day has no release tags until it has a dev site (#1525); its sets are named for --release.
  const prefix = gisday ? undefined : { production: 'prod-', development: 'dev-' }[envName];

  if (!prefix) {
    // local and local-production are never tagged; name the set for the bundle it served.
    return 'untagged-' + fallbackBundle.replace(/\.js$/, '');
  }

  try {
    const tags = execFileSync('git', ['tag', '--sort=-creatordate', '--list', prefix + '*'], {
      cwd: REPO,
      encoding: 'utf8'
    });
    const newest = tags
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)[0];

    if (newest) {
      return newest;
    }
  } catch {
    // git is not reachable from in here; say what to pass instead.
  }

  console.error('Could not work out the release for "' + envName + '".');
  console.error('Pass --release <tag>, for example --release ' + prefix + '2026-10-06.');
  process.exit(2);
}

/**
 * GIS Day's pages: the public routes the end-to-end suite lists, plus every page reachable from them,
 * with one detail page of each kind (one session, one presenter) rather than all of them. Admin and
 * signed-in pages need a sign-in and are not reached.
 */
async function gisdayRoutesToCapture(page) {
  const listed = fs.readFileSync(path.join(REPO, 'test/e2e/gisday/routes.ts'), 'utf8');
  const seeds = [...listed.matchAll(/path: '(\/[^']*)', name/g)].map((m) => m[1]);
  const skip = /^\/(admin|account|login|logout|callback|signup|assets|forbidden)(\/|$)/i;
  const kindOf = (route) => route.replace(/[0-9a-f]{8}-[0-9a-f-]{27}$/i, ':guid');
  const routes = new Set();
  const queue = seeds.slice();

  while (queue.length > 0 && routes.size < 150) {
    const route = queue.shift();

    if (routes.has(route)) {
      continue;
    }

    routes.add(route);

    try {
      await page.goto(addressOf(route), { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(3000);

      const hrefs = await page.$$eval('a[href^="/"]', (anchors) => anchors.map((a) => a.getAttribute('href')));

      for (const href of hrefs) {
        const next = href.split(/[?#]/)[0].replace(/\/$/, '') || '/';
        // A detail page (one ending in an id) is captured once per kind, not once per session.
        const sameKind = kindOf(next) !== next && [...routes, ...queue].some((known) => kindOf(known) === kindOf(next));

        if (!skip.test(next) && !/\.[a-z0-9]{2,4}$/i.test(next) && !routes.has(next) && !queue.includes(next) && !sameKind) {
          queue.push(next);
        }
      }
    } catch {
      // A page that does not load is still captured, so its failure shows in the set.
    }
  }

  const all = [...routes].sort();

  return only.length > 0 ? all.filter((route) => matchesOnly(route, only)) : all;
}

/** The test admin's sign-in, read from the file and never printed. */
function signInDetails() {
  const values = {};

  for (const line of fs.readFileSync(signedInFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);

    if (match) {
      values[match[1]] = match[2];
    }
  }

  if (!values.TEST_ADMIN_EMAIL || !values.TEST_ADMIN_PASSWORD) {
    console.error(signedInFile + ' has no TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD; run scripts/gisday-auth0-dev.ps1.');
    process.exit(2);
  }

  return { email: values.TEST_ADMIN_EMAIL, password: values.TEST_ADMIN_PASSWORD };
}

/**
 * Gets a page back to the site whenever it lands on the development tenant: signs in on the login form,
 * and accepts the "Authorize App" screen, which Auth0 shows a localhost app on most sign-ins.
 */
async function throughSignIn(page) {
  const { email, password } = signInDetails();

  for (let step = 0; step < 8; step++) {
    await page.waitForLoadState('domcontentloaded');
    // The site starts loading, then sends the browser to Auth0 a moment later to renew the sign-in, so
    // "back on the site" only counts once the page has stayed there for a few seconds.
    await page.waitForTimeout(4000);

    if (new URL(page.url()).origin === baseUrl) {
      return;
    }

    if (await page.locator('input[name="password"]').count()) {
      await page.fill('input[name="username"], input[name="email"]', email);
      await page.fill('input[name="password"]', password);
      await page.click('button[type="submit"][name="action"], button[type="submit"]');
    } else if (await page.getByRole('button', { name: 'Accept' }).count()) {
      await page.getByRole('button', { name: 'Accept' }).click();
    }

    await page.waitForTimeout(2500);
  }

  throw new Error('Could not get back to the site from ' + new URL(page.url()).origin);
}

/** Signs in from the home page's Login link. */
async function signIn(page) {
  await page.goto(addressOf('/'), { waitUntil: 'domcontentloaded' });
  await page.getByText('Login/Signup').first().click();
  await page.waitForTimeout(2000);
  await throughSignIn(page);
  await page.waitForTimeout(2000);
}

/** The pages behind the sign-in: every admin section's list, add and edit forms, and the account pages. */
async function signedInRoutesToCapture(page) {
  const sections = fs
    .readFileSync(path.join(REPO, 'libs/gisday/platform/ngx/core/src/lib/pages/admin/admin.routes.ts'), 'utf8')
    .match(/path: '([a-z-]+)'/g)
    .map((m) => m.slice(7, -1));
  const routes = ['/account', '/account/details', '/account/classes', '/account/checkins', '/account/submissions'];

  for (const section of [...new Set(sections)]) {
    routes.push('/admin/' + section);

    try {
      await page.goto(addressOf('/admin/' + section), { waitUntil: 'domcontentloaded' });
      await throughSignIn(page);
      await page.waitForTimeout(3000);

      const links = await page.$$eval('a[href]', (anchors) => anchors.map((a) => a.getAttribute('href')));
      const add = links.find((href) => href && href.startsWith('/admin/' + section + '/add'));
      const edit = links.find((href) => href && href.startsWith('/admin/' + section + '/edit/'));

      if (add) routes.push(add);
      if (edit) routes.push(edit);
    } catch {
      // A section that does not load is still captured as its list page.
    }
  }

  // A session as a signed-in visitor sees it: registration and the feedback form.
  await page.goto(addressOf('/sessions'), { waitUntil: 'domcontentloaded' });
  await throughSignIn(page);
  await page.waitForTimeout(3000);

  const session = (await page.$$eval('a[href]', (anchors) => anchors.map((a) => a.getAttribute('href')))).find(
    (href) => href && href.startsWith('/sessions/details/')
  );

  if (session) routes.push(session);

  const all = [...new Set(routes)].sort();

  return only.length > 0 ? all.filter((route) => matchesOnly(route, only)) : all;
}

async function routesToCapture(page) {
  if (gisday && signedInFile) {
    return signedInRoutesToCapture(page);
  }

  if (gisday) {
    return gisdayRoutesToCapture(page);
  }

  const routes = new Set(['/map', '/all-maps']);
  const sections = ['/all-maps/campus-events', '/all-maps/parking', '/all-maps/operations', '/all-maps/campus'];

  for (const section of sections) {
    try {
      await page.goto(addressOf(section), { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(2500);

      const hrefs = await page.$$eval(
        'a[href^="/events/"], a[href^="/parking/"], a[href^="/operations/"], a[href^="/campus/"], a[href^="/kiosk/"]',
        (anchors) => anchors.map((a) => a.getAttribute('href'))
      );

      hrefs.filter(Boolean).forEach((href) => routes.add(href));
      routes.add(section);
    } catch {
      // A section this environment does not publish is not an error; it contributes nothing.
    }
  }

  if (!routesOnly) {
    // The maps that cannot be reached by URL without choosing in a builder first.
    const inventoryPath = path.join(REPO, 'tools/builder-inventory/builder-inventory.generated.json');

    if (fs.existsSync(inventoryPath)) {
      const inventory = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));

      for (const map of inventory.maps || []) {
        for (const destination of map.destinations || []) {
          if (destination.shareTarget) {
            routes.add(destination.shareTarget);
          }
        }
      }
    }
  }

  const all = [...routes].sort();

  return only.length > 0 ? all.filter((route) => matchesOnly(route, only)) : all;
}

/**
 * Waits until the map is safe to photograph.
 *
 * Two different signals, in order, both from the map probe and both documented on it:
 *
 * - `ready` means every layer has settled - "layer state is now worth reading". It is **not** a
 *   signal that the canvas is finished.
 * - `drawing` is the later one. `MapView.updating` stays true while the view is fetching or
 *   painting, and the probe says it plainly: "Anything that captures the canvas - a screenshot, a
 *   pixel assertion - has to wait for this, or it records a half-drawn map."
 *
 * Waiting on `ready` alone is how two earlier runs of this tool produced a 45% "difference" that was
 * one side photographed before its basemap had drawn. See docs/testing-maps.md.
 */
async function settle(page) {
  await page.waitForTimeout(1500);

  if (gisday) {
    // No map and no notices: the page is ready once the app has drawn and its data has arrived.
    try {
      await page.waitForFunction(() => (document.querySelector('tamu-gisc-root')?.children.length ?? 0) > 0, {
        timeout: 30000
      });
    } catch {
      // Captured anyway, as for AggieMap.
    }

    await page.waitForTimeout(4000);

    return { settled: true };
  }

  try {
    await page.waitForFunction(
      () => {
        const root = document.querySelector('tamu-gisc-aggiemap-app-root');

        return root !== null && root.children.length > 0;
      },
      { timeout: 30000 }
    );
  } catch {
    // Not photographed: the caller judges whether the app rendered at all (`whyNotRendered`, #1936).
  }

  let why = null;

  try {
    // Layers first, then the canvas. A page with no probe is not a map and needs neither.
    await page.waitForFunction(() => !window.__tamuGiscMapProbe || window.__tamuGiscMapProbe.ready === true, {
      timeout: 60000,
      polling: 500
    });
  } catch {
    why = 'its layers were still loading after 60 s';
  }

  // Then what the page shows, steady for two seconds (#1937): the probe ready and not drawing, and no spinner on the
  // page. One reading of `drawing === false` let two production pages be taken blank with the layer list spinning.
  if (!why) {
    const readings = [];
    const until = Date.now() + 60000;

    while (!drawnFor(readings) && Date.now() < until) {
      readings.push(
        await page
          .evaluate(() => {
            const probe = window.__tamuGiscMapProbe;
            const spinners = [...document.querySelectorAll('.spinning-loader')].filter(
              (spinner) => spinner.getClientRects().length > 0
            ).length;

            return { ready: probe ? probe.ready === true : null, drawing: probe ? probe.drawing !== false : null, spinners };
          })
          .catch(() => ({ ready: false, drawing: true, spinners: 0 }))
      );

      if (!drawnFor(readings)) {
        await page.waitForTimeout(500);
      }
    }

    if (!drawnFor(readings)) {
      const last = readings[readings.length - 1];

      why =
        last && last.spinners > 0
          ? 'it was still showing ' + last.spinners + ' spinner(s) after 60 s'
          : 'it was still drawing after 60 s';
    }
  }

  // The notices dismiss themselves after about ten seconds; they are outlasted rather than hidden, so
  // the space they occupied is still compared.
  await page.waitForTimeout(11000);

  // Settled is not the same as drawn: a visible layer that never loaded leaves its part of the map empty,
  // as on the parking maps in production/prod-2026-10-20 (#2346). An errored layer is a layer failure,
  // which the smoke suite reports; this is only about whether the picture is finished.
  if (!why) {
    const unloaded = await page
      .evaluate(async () => {
        const probe = window.__tamuGiscMapProbe;

        if (!probe || typeof probe.snapshot !== 'function') {
          return [];
        }

        return ((await probe.snapshot()).layers || [])
          .filter((layer) => layer.visible && !layer.loaded && !layer.error)
          .map((layer) => layer.title || layer.id);
      })
      .catch(() => []);

    if (unloaded.length) {
      why = 'visible layers had not loaded: ' + unloaded.join(', ');
    }
  }

  // A map that never settles is still photographed, because it is worth seeing, but the caller records
  // it, so a comparison can tell an unfinished map from a changed one (#2346).
  return why ? { settled: false, why } : { settled: true };
}

(async () => {
  const started = Date.now();
  const browser = await chromium.launch();
  // Signed in, every page shares one browser context, so the sign-in carries from page to page.
  const signedInContext = signedInFile ? await browser.newContext({ timezoneId: 'America/Chicago' }) : null;
  const probePage = signedInContext
    ? await signedInContext.newPage()
    : await browser.newPage({ viewport: VIEWPORTS.desktop, timezoneId: 'America/Chicago' });

  if (signedInContext) {
    await probePage.setViewportSize(VIEWPORTS.desktop);
    await signIn(probePage);
  }

  if (actingAs) {
    await probePage.addInitScript(HIDE_ACTING_AS);
  }

  await probePage.goto(addressOf(''), { waitUntil: 'domcontentloaded' });

  const build = await buildIdentity(probePage);
  const routes = await routesToCapture(probePage);

  // A part that matches nothing used to capture nothing quietly, and still wrote a manifest for the empty
  // set. Say so and stop, before anything is recorded (#3927).
  if (only.length > 0 && routes.length === 0) {
    console.error('--only ' + only.join(', ') + ' matched no route of the ' + envName + ' set.');
    console.error("A part matches a route whole, or its file name exactly, or ends with '*' for a prefix:");
    console.error('  --only /map         captures /map and nothing else');
    console.error('  --only /parking/*   captures every route under /parking/');
    process.exit(2);
  }

  await probePage.close();

  const release = resolveRelease(build);
  const setName =
    (gisday ? 'gisday-' : '') +
    (actingAs ? envName + '-as-' + actingAs : envName) +
    (signedInFile ? '-signed-in' : '') +
    (recheck ? '-recheck' : '');
  const outDir = path.join(outRoot, setName, release);
  const manifestPath = path.join(outDir, 'manifest.json');

  // A set already here for this release must have come from the same bundle. If it did not, either
  // the tag names a different build or the environment moved under it, and overwriting would quietly
  // replace a baseline with pictures of something else.
  // Shots an earlier run of this set took before their map had finished, taken again now (#2346).
  let unsettled = {};

  if (fs.existsSync(manifestPath)) {
    const existing = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    unsettled = existing.unsettled || {};

    if (existing.build && existing.build !== build && !force) {
      console.error('Release ' + release + ' on ' + envName + ' was captured from bundle ' + existing.build + ',');
      console.error('but ' + baseUrl + ' is serving ' + build + ' now.');
      console.error('Either the tag is wrong, or this environment has been redeployed since.');
      console.error('Capture under its own release name, or pass --force to overwrite deliberately.');
      process.exit(3);
    }
  }

  fs.mkdirSync(path.join(outDir, 'desktop'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'phone'), { recursive: true });

  const found = releaseCommit(REPO, release);
  const manifest = {
    app: app,
    environment: envName,
    baseUrl: baseUrl,
    actingAs: actingAs || null,
    release: release,
    ...commitFields(found),
    build: build,
    capturedAt: centralNow(),
    viewports: VIEWPORTS,
    routeCount: routes.length,
    routes: routes,
    // `<viewport>/<file>` for each shot taken before its map had finished, and why (#2346)
    unsettled: unsettled,
    note:
      'Captured by tools/visual-baselines/capture.mjs. `release` is the tag recording which commit ' +
      'this environment serves; `build` is the bundle hash actually served, which is what proves it, ' +
      'because the build banner prints placeholders on IIS-served environments (#1306).'
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  console.log('environment ' + envName + ' (' + baseUrl + ')' + (actingAs ? ', as ' + actingAs : ''));
  console.log(releaseLine(release, found));
  console.log('build        ' + build);
  console.log('routes       ' + routes.length + ' x ' + Object.keys(VIEWPORTS).length + ' viewports');
  console.log('out          ' + outDir);

  // A narrow run says which routes it picked before it starts, so `--only /map` quietly becoming all 734
  // of them is seen in the first seconds rather than inferred from a progress line 20 minutes in (#3927).
  if (only.length > 0) {
    console.log('--only       ' + only.join(', '));

    for (const route of routes) {
      console.log('             ' + route);
    }

    const unmatched = only.filter((part) => !routes.some((route) => matchesOnly(route, [part])));

    if (unmatched.length > 0) {
      console.log('             matched nothing: ' + unmatched.join(', '));
    }
  }

  const jobs = [];

  for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
    for (const route of routes) {
      jobs.push({
        viewportName: viewportName,
        viewport: viewport,
        route: route,
        file: path.join(outDir, viewportName, slugFor(route) + '.png')
      });
    }
  }

  const keyOf = (job) => job.viewportName + '/' + path.basename(job.file);
  const todo = jobs.filter((job) => !fs.existsSync(job.file) || unsettled[keyOf(job)]);

  console.log('to capture   ' + todo.length + ' (' + (jobs.length - todo.length) + ' already on disk, resuming)\n');

  let done = 0;
  let failed = 0;
  const queue = todo.slice();

  await Promise.all(
    Array.from({ length: signedInContext ? 1 : concurrency }, async () => {
      // A fresh browser session for every shot, unless signed in, where the session is the sign-in. A page
      // remembers state between visits (an event map highlights the last choice made on it), so a shared
      // session made each picture depend on the one taken before it (#2347).
      const open = async () => {
        const context = signedInContext || (await browser.newContext({ timezoneId: 'America/Chicago' }));

        if (actingAs) {
          await context.addInitScript(HIDE_ACTING_AS);
        }

        return { context, page: await context.newPage() };
      };
      const close = ({ context, page }) => (signedInContext ? page.close() : context.close());

      while (queue.length) {
        const job = queue.shift();

        try {
          let result = { settled: false };
          let notRendered = null;

          // Two tries for a map that does not finish: a slow service is often slow only once. Likewise a page the
          // app did not render, such as IIS's 404 during a blip (#1936).
          for (let attempt = 1; attempt <= 2 && !result.settled; attempt += 1) {
            const session = await open();

            try {
              await session.page.setViewportSize(job.viewport);
              const response = await session.page.goto(addressOf(job.route), {
                waitUntil: 'domcontentloaded',
                timeout: 60000
              });

              if (signedInContext) {
                await throughSignIn(session.page);
              }

              result = await settle(session.page);

              // Only a page the app rendered is a picture of the app. Anything else is not photographed: a file on
              // disk counts as done when a run resumes, so a 404 written here would never be taken again.
              notRendered = whyNotRendered({
                status: response ? response.status() : null,
                rootContent: await session.page
                  .evaluate((selector) => document.querySelector(selector)?.children.length ?? null, appRoot)
                  .catch(() => null)
              });

              if (notRendered) {
                result = { settled: false };
                continue;
              }

              if (result.settled || attempt === 2) {
                // A GIS Day page scrolls, so the whole page is the picture; a map is one screen.
                await session.page.screenshot({ path: job.file, fullPage: gisday });
              }
            } finally {
              await close(session);
            }
          }

          if (notRendered) {
            throw new Error('not a picture of the app, twice: ' + notRendered);
          }

          if (result.settled) {
            delete unsettled[keyOf(job)];
          } else {
            unsettled[keyOf(job)] = result.why;
            console.log('  ~ ' + job.viewportName + ' ' + job.route + ': taken unfinished, ' + result.why);
          }
        } catch (error) {
          failed += 1;
          console.log('  ! ' + job.viewportName + ' ' + job.route + ': ' + String(error).split('\n')[0].slice(0, 90));
        }

        done += 1;

        if (done % 25 === 0) {
          const rate = (Date.now() - started) / done / 1000;
          const left = Math.round((queue.length * rate) / 60);

          console.log('  ' + done + '/' + todo.length + ' captured, ' + failed + ' failed, about ' + left + ' min left');
        }
      }
    })
  );

  await browser.close();

  manifest.completedAt = centralNow();
  manifest.captured = done - failed;
  manifest.failed = failed;
  manifest.unsettled = unsettled;

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  console.log(
    '\ndone: ' +
      (done - failed) +
      ' captured, ' +
      failed +
      ' failed, ' +
      Object.keys(unsettled).length +
      ' unfinished, ' +
      Math.round((Date.now() - started) / 60000) +
      ' min'
  );
})();
