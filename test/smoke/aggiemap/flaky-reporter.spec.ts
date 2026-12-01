import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import type { FullConfig, Suite } from '@playwright/test/reporter';
import { expect, test } from '@playwright/test';

import FlakyReporter, { firstLine } from './flaky-reporter';

/**
 * A run names its flaky tests (#3930).
 *
 * Pure: no browser and no environment. The reporter is given a run made by hand, so that it is proven to name a test that
 * passed on a retry and to stay silent about one that failed every attempt, passed first time or was skipped.
 */

/** What the reporter reads of a test: Playwright's own outcome, and one result for each attempt. */
function ranAs(outcome: string, title: string, errors: Array<string | undefined>) {
  return {
    outcome: () => outcome,
    location: { file: path.join('/suite', 'bus.spec.ts'), line: 41 },
    titlePath: () => ['', 'chromium', 'bus.spec.ts', 'bus routes', title],
    parent: { project: () => ({ name: 'chromium' }) },
    results: errors.map((message) => ({ error: message === undefined ? undefined : { message } }))
  };
}

/** What a run of these tests prints, and what it adds to a GitHub run's page when there is one. */
function said(tests: ReturnType<typeof ranAs>[], summary?: string): string {
  const printed: string[] = [];
  const log = console.log;
  const was = process.env.GITHUB_STEP_SUMMARY;

  console.log = (line: string) => printed.push(line);
  delete process.env.GITHUB_STEP_SUMMARY;

  if (summary) {
    process.env.GITHUB_STEP_SUMMARY = summary;
  }

  try {
    const reporter = new FlakyReporter();

    reporter.onBegin({ rootDir: path.resolve('/suite') } as FullConfig, { allTests: () => tests } as unknown as Suite);
    reporter.onEnd();
  } finally {
    console.log = log;
    delete process.env.GITHUB_STEP_SUMMARY;

    if (was !== undefined) {
      process.env.GITHUB_STEP_SUMMARY = was;
    }
  }

  return printed.join('\n');
}

test.describe('naming the flaky tests of a run', () => {
  const second = ranAs('flaky', 'shows its stops', ['Error: no stops drawn\n\nCall log:', undefined]);
  const third = ranAs('flaky', 'lists its routes', ['Error: timed out', 'Error: timed out', undefined]);
  const others = [
    ranAs('expected', 'passes first time', [undefined]),
    ranAs('unexpected', 'fails every attempt', ['Error: broken', 'Error: broken', 'Error: broken']),
    ranAs('skipped', 'does not run', [])
  ];

  test('each is named, with its file and line, its attempts and what it first failed with', () => {
    const output = said([...others, second, third]);

    expect(output).toContain('[smoke] flaky: 2 tests passed only on a retry');
    expect(output).toContain(
      'bus.spec.ts:41 [chromium] bus routes › shows its stops (attempt 2; first failed with: Error: no stops drawn)'
    );
    expect(output).toContain('bus routes › lists its routes (attempt 3; first failed with: Error: timed out)');
  });

  test('a test that passed first time, failed every attempt or was skipped is not', () => {
    expect(said([...others, second])).not.toMatch(/passes first time|fails every attempt|does not run/);
  });

  test('a run with none says nothing', () => {
    expect(said(others)).toBe('');
  });

  test("a GitHub run's page is told, after what it already holds", () => {
    const summary = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'flaky-')), 'summary.md');

    fs.writeFileSync(summary, 'before\n');
    said([second], summary);

    const page = fs.readFileSync(summary, 'utf8');

    expect(page).toMatch(/^before\n/);
    expect(page).toContain('**1 flaky**');
    expect(page).toContain('- `bus.spec.ts:41` [chromium] `bus routes › shows its stops`, attempt 2.');
  });

  test('a long or coloured message is one short line', () => {
    expect(firstLine('\u001b[31mError: red\u001b[39m\nmore')).toBe('Error: red');
    expect(firstLine(`Error: ${'x'.repeat(400)}`)).toHaveLength(160);
    expect(firstLine(undefined)).toBe('no message');
  });
});
