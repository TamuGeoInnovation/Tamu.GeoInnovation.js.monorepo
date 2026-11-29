/**
 * A route's file name, and `--only` picking a route (#2841, #3927).
 *
 *   node --test tools/visual-baselines/*.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { matchesOnly, slugFor } from './slug.mjs';

const destination = '/events/big-event/map/d?map-type=Tool+Dropoff';

test('a builder destination has a file name with none of the characters -Only refuses', () => {
  assert.equal(slugFor(destination), 'events-big-event-map-d__map-type__Tool-Dropoff');
  assert.match(slugFor(destination), /^[A-Za-z0-9._-]+$/);
});

test('--only picks a route whole, not by a part found anywhere in it (#3927)', () => {
  assert.equal(matchesOnly('/map', ['/map']), true);
  // The fault: `/map` is inside every map's own address, so a substring match captured all of them.
  assert.equal(matchesOnly('/map/d/bus', ['/map']), false);
  assert.equal(matchesOnly('/events/muster/map', ['/map']), false);
  assert.equal(matchesOnly(destination, ['big-event']), false);
});

test('--only ending in `*` picks every route beginning with it (#3927)', () => {
  assert.equal(matchesOnly('/parking/soccer-parking', ['/parking/*']), true);
  assert.equal(matchesOnly('/parking/timed-parking', ['/parking/*']), true);
  assert.equal(matchesOnly('/events/muster', ['/parking/*']), false);
  // `/map*` takes the route itself as well as everything under it; `/map/*` takes only what is under it.
  assert.equal(matchesOnly('/map', ['/map*']), true);
  assert.equal(matchesOnly('/map/d/bus', ['/map*']), true);
  assert.equal(matchesOnly('/map', ['/map/*']), false);
  assert.equal(matchesOnly('/map/d/bus', ['/map/*']), true);
});

test('--only picks a route by its exact file name, which a page pick gives', () => {
  assert.equal(matchesOnly(destination, ['events-big-event-map-d__map-type__Tool-Dropoff']), true);
  // a file name picks that route only, not every route it begins
  assert.equal(matchesOnly('/events/big-event', ['events-big-event-map-d__map-type__Tool-Dropoff']), false);
});

test('--only takes several parts, each of either form', () => {
  const parts = ['/map', '/parking/*', 'events-big-event-map-d__map-type__Tool-Dropoff'];

  assert.equal(matchesOnly('/map', parts), true);
  assert.equal(matchesOnly('/parking/soccer-parking', parts), true);
  assert.equal(matchesOnly(destination, parts), true);
  assert.equal(matchesOnly('/map/d/bus', parts), false);
});
