import { foldIcsLine, icsCalendar, icsProblems, icsText, CalendarEntry } from './ics';

/**
 * The calendar file other applications subscribe to (#4107). A client is strict about what a reader would not notice,
 * so each test asks the written file - its lines, its folding, its `DTEND` - and every file is run through
 * `icsProblems`, not searched for a date.
 */
describe('icsCalendar', () => {
  const stamp = Date.UTC(2026, 11, 4);
  const calendar = (entries: CalendarEntry[]) =>
    icsCalendar({ productId: '-//Test//Feed//EN', name: 'Test feed', stamp, entries });
  const unfolded = (text: string) => text.replace(/\r\n /g, '').split('\r\n');

  it('writes a one-day all-day entry ending the next day', () => {
    const text = calendar([{ uid: 'one@test', summary: 'Muster', start: '2026-04-21' }]);

    expect(icsProblems(text)).toEqual([]);
    expect(unfolded(text)).toEqual(
      expect.arrayContaining(['DTSTART;VALUE=DATE:20260421', 'DTEND;VALUE=DATE:20260422', 'DTSTAMP:20261204T000000Z'])
    );
  });

  it('writes a range as one entry whose DTEND is the day after its last day', () => {
    const text = calendar([{ uid: 'span@test', summary: 'Commencement', start: '2026-05-06', end: '2026-05-09' }]);

    expect(icsProblems(text)).toEqual([]);
    expect(unfolded(text).filter((line) => line.startsWith('DT') && !line.startsWith('DTSTAMP'))).toEqual([
      'DTSTART;VALUE=DATE:20260506',
      'DTEND;VALUE=DATE:20260510'
    ]);
  });

  it('crosses a month and a year end', () => {
    const text = calendar([{ uid: 'eve@test', summary: 'Eve', start: '2026-12-31' }]);

    expect(unfolded(text)).toContain('DTEND;VALUE=DATE:20270101');
  });

  it('writes a moment that says its zone as a timed entry in UTC', () => {
    const text = calendar([
      { uid: 'kickoff@test', summary: 'Kickoff', start: '2026-10-02T19:00:00-05:00', end: '2026-10-02T22:00:00-05:00' }
    ]);

    expect(icsProblems(text)).toEqual([]);
    expect(unfolded(text)).toEqual(expect.arrayContaining(['DTSTART:20261003T000000Z', 'DTEND:20261003T030000Z']));
  });

  it('writes a Date and epoch milliseconds as moments', () => {
    const text = calendar([
      { uid: 'date@test', summary: 'A', start: new Date(Date.UTC(2026, 9, 2, 19)) },
      { uid: 'epoch@test', summary: 'B', start: Date.UTC(2026, 9, 3, 19) }
    ]);

    expect(icsProblems(text)).toEqual([]);
    expect(unfolded(text)).toEqual(expect.arrayContaining(['DTSTART:20261002T190000Z', 'DTSTART:20261003T190000Z']));
  });

  it('refuses a time with no zone, rather than read it in the build machine’s zone', () => {
    expect(() => calendar([{ uid: 'x@test', summary: 'X', start: '2026-10-02T19:00:00' }])).toThrow(/says its zone/);
  });

  it('refuses a date that does not exist, a range that ends first, and a date mixed with a moment', () => {
    expect(() => calendar([{ uid: 'x@test', summary: 'X', start: '2026-02-30' }])).toThrow(/not a date/);
    expect(() => calendar([{ uid: 'x@test', summary: 'X', start: '2026-05-09', end: '2026-05-06' }])).toThrow(/before/);
    expect(() => calendar([{ uid: 'x@test', summary: 'X', start: '2026-05-09', end: Date.UTC(2026, 4, 10) }])).toThrow(
      /both be dates/
    );
  });

  it('writes a calendar with no entries', () => {
    const text = calendar([]);

    expect(icsProblems(text)).toEqual([]);
    expect(text).not.toContain('BEGIN:VEVENT');
  });

  it('ends every line with CRLF and escapes text', () => {
    const text = calendar([
      { uid: 'text@test', summary: 'Ring Day; Fall, 2026', start: '2026-11-06', description: 'Line one\nC:\\path' }
    ]);

    expect(text.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
    expect(unfolded(text)).toEqual(
      expect.arrayContaining(['SUMMARY:Ring Day\\; Fall\\, 2026', 'DESCRIPTION:Line one\\nC:\\\\path'])
    );
  });
});

describe('foldIcsLine', () => {
  const octets = (line: string) => new TextEncoder().encode(line).length;

  it('leaves a short line alone', () => {
    expect(foldIcsLine('SUMMARY:Muster')).toBe('SUMMARY:Muster\r\n');
  });

  it('folds at 75 octets, counting the continuation line’s space', () => {
    const line = `DESCRIPTION:${'a'.repeat(200)}`;
    const physical = foldIcsLine(line).split('\r\n').slice(0, -1);

    expect(physical.every((part) => octets(part) <= 75)).toBe(true);
    expect(octets(physical[0])).toBe(75);
    expect(physical.slice(1).every((part) => part.startsWith(' '))).toBe(true);
    expect(physical.map((part, i) => (i ? part.slice(1) : part)).join('')).toBe(line);
  });

  it('never splits a character that is more than one octet', () => {
    const line = `SUMMARY:${'é'.repeat(80)}`;
    const physical = foldIcsLine(line).split('\r\n').slice(0, -1);

    expect(physical.every((part) => octets(part) <= 75)).toBe(true);
    expect(physical.map((part, i) => (i ? part.slice(1) : part)).join('')).toBe(line);
  });
});

describe('icsText', () => {
  it('escapes backslash first, so an escape is not escaped twice', () => {
    expect(icsText('a\\;b')).toBe('a\\\\\\;b');
  });
});

describe('icsProblems', () => {
  const good = icsCalendar({
    productId: '-//Test//Feed//EN',
    name: 'Test',
    stamp: 0,
    entries: [{ uid: 'a@test', summary: 'A', start: '2026-04-21' }]
  });

  it('finds nothing wrong with a file icsCalendar wrote', () => {
    expect(icsProblems(good)).toEqual([]);
  });

  it('finds LF endings, an over-long line, a missing DTSTART and a range that ends first', () => {
    expect(icsProblems(good.replace(/\r\n/g, '\n'))).toContain('the file does not end with CRLF');
    expect(icsProblems(good.replace('SUMMARY:A', `SUMMARY:${'A'.repeat(80)}`))).toContain(
      'line 12 is longer than 75 octets'
    );
    expect(icsProblems(good.replace(/DTSTART[^\r]*\r\n/, ''))).toContain('a@test has no DTSTART');
    expect(icsProblems(good.replace('DTEND;VALUE=DATE:20260422', 'DTEND;VALUE=DATE:20260421'))).toContain(
      'a@test ends before it starts'
    );
  });
});
