/**
 * Reading the schedule pages out of the definitions (#2050).
 *
 *   node --test tools/event-dates/*.test.mjs
 *
 * Reads the real definitions, so a map whose schedule the tool cannot see is caught here and not by
 * somebody noticing its dates went stale.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { readDefinitions } from './definitions.mjs';

const map = (id) => readDefinitions().find((m) => m.id === id);

test("tennis is checked against the men's and the women's schedule", () => {
  // The map covers both teams' home matches at the Mitchell Tennis Center; with the men's page alone,
  // every women's match was missing and nothing said so.
  assert.deepEqual(map('tennis-parking').schedules, [
    'https://12thman.com/sports/mens-tennis/schedule',
    'https://12thman.com/sports/womens-tennis/schedule'
  ]);
});

test('a map with one schedule page has a list of one', () => {
  assert.deepEqual(map('football-parking').schedules, ['https://12thman.com/sports/football/schedule']);
});

test('the tailgating map writes its schedule page out, so the tool reads it', () => {
  // Until #4071 this map took its schedule from the football parking map's configuration, and the tool
  // could only report the expression `FootballParkingConfiguration.scheduleUrl`: a schedule it cannot read
  // is a schedule nobody checks, which is the whole reason this tool exists. The map states it itself now.
  const tailgating = map('tailgating');

  assert.deepEqual(tailgating.schedules, ['https://12thman.com/sports/football/schedule']);
  assert.equal(tailgating.scheduleExpression, null);
});

test('no map leaves its schedule as an expression the tool can only report', () => {
  // The invariant #4071 created, and the one worth holding: a map's definition states its own values
  // (#4067). A map that goes back to reading another map's configuration fails here, and by name.
  //
  // Nothing is computed any more, so `readDefinitions`' own reporting of an expression now has no live
  // example. It is kept because this is what it would catch.
  const computed = readDefinitions()
    .filter((m) => m.scheduleExpression)
    .map((m) => m.id + ' => ' + m.scheduleExpression);

  assert.deepEqual(computed, []);
});
