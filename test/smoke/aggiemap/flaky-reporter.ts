import * as fs from 'fs';
import * as path from 'path';

import type { FullConfig, Reporter, Suite } from '@playwright/test/reporter';

/** A test that failed and then passed on a retry: what to open an issue with. */
export interface FlakyTest {
  /** `bus.spec.ts:41`, as an issue would name it. */
  where: string;
  title: string;
  project: string;
  attempts: number;
  /** What its first attempt failed with, on one line. */
  error: string;
}

/**
 * The line a run says when it had flaky tests, and the one the workflow's record of a shard can look for. Nothing is
 * said when there were none.
 */
export function flakyLines(flaky: FlakyTest[]): string[] {
  if (flaky.length === 0) {
    return [];
  }

  return [
    `[smoke] flaky: ${flaky.length} ${flaky.length === 1 ? 'test' : 'tests'} passed only on a retry`,
    ...flaky.map((t) => `  ${t.where} [${t.project}] ${t.title} (attempt ${t.attempts}; first failed with: ${t.error})`)
  ];
}

/** The same as a list for the page of a GitHub run, where a green run otherwise says nothing. */
export function flakyMarkdown(flaky: FlakyTest[]): string {
  if (flaky.length === 0) {
    return '';
  }

  const code = (text: string) => `\`${text.replace(/`/g, "'")}\``;

  return [
    `**${flaky.length} flaky**: passed only on a retry, so the run is not failed by them.`,
    '',
    ...flaky.map(
      (t) => `- ${code(t.where)} [${t.project}] ${code(t.title)}, attempt ${t.attempts}. First: ${code(t.error)}`
    ),
    ''
  ].join('\n');
}

/** A failed attempt's message on one line, without terminal colours, short enough to read in a list. */
export function firstLine(message: string | undefined): string {
  const line = (message ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/\u001b\[[0-9;]*m/g, '')
    .split('\n')
    .map((part) => part.trim())
    .find((part) => part !== '');

  return line === undefined ? 'no message' : line.length > 160 ? `${line.slice(0, 157)}...` : line;
}

/**
 * Says which tests were flaky (#3930).
 *
 * The suite retries a failed test twice, so one that passes on a retry leaves the run green, and a scheduled run that
 * is green is read by nobody. The run stays green: a retry that passes is not a failure. It names each test, with the
 * attempts it needed, at the end of the run's output and on the GitHub run's page, so that a flakiness issue can be
 * opened with a count. Whether a test was flaky is Playwright's own answer, not read from its output.
 */
export default class FlakyReporter implements Reporter {
  private suite: Suite | undefined;
  private root = '';

  public onBegin(config: FullConfig, suite: Suite): void {
    this.suite = suite;
    this.root = config.rootDir;
  }

  public onEnd(): void {
    const flaky = (this.suite?.allTests() ?? [])
      .filter((test) => test.outcome() === 'flaky')
      .map((test) => ({
        where: `${path.relative(this.root, test.location.file).split(path.sep).join('/')}:${test.location.line}`,
        // Without the project and the file, which `titlePath` starts with and the line already says.
        title: test.titlePath().slice(3).join(' › '),
        project: test.parent.project()?.name ?? '',
        attempts: test.results.length,
        error: firstLine(test.results[0]?.error?.message)
      }));

    if (flaky.length === 0) {
      return;
    }

    console.log(`\n${flakyLines(flaky).join('\n')}`);

    if (process.env.GITHUB_STEP_SUMMARY) {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${flakyMarkdown(flaky)}\n`);
    }
  }

  /** The other reporters print the run; this only adds to it. */
  public printsToStdio(): boolean {
    return false;
  }
}
