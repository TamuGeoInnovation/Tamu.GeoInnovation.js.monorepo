/**
 * An iCalendar file (RFC 5545) that a calendar application can subscribe to, and a check of one (#4107).
 *
 * Calendar clients are strict where a person reading the file would not notice: lines end in CRLF, no line is longer
 * than 75 octets (longer ones are folded onto continuation lines that start with a space), text escapes `\`, `;`, `,`
 * and newlines, and an all-day entry's `DTEND` is the day **after** its last day. `icsCalendar` writes all of that,
 * and throws on anything it cannot write correctly rather than leaving an entry out, because a feed that silently
 * loses an event is worse than one that fails: nobody looks at a feed again once it is subscribed to.
 *
 * Dates follow the event maps' `eventDates`: a `YYYY-MM-DD` string is a calendar date, so the entry is all-day. Any
 * other value is a moment, so the entry is timed: a `Date`, epoch milliseconds, or a string that says its zone
 * (`2026-10-02T19:00:00-05:00`, or `...Z`). A string with a time and no zone is refused - it would be read in the zone
 * of whatever machine runs the build, which is UTC in a container, and put a 7 PM kickoff at 2 PM.
 */

/** One entry: a calendar date or range of dates, or a timed one. */
export interface CalendarEntry {
  /** Globally unique, and the same on every rebuild, so a subscriber's calendar updates the entry rather than adding a copy. */
  uid: string;
  summary: string;
  /** The first day (`YYYY-MM-DD`, all-day) or the moment it starts (timed). */
  start: string | Date | number;
  /**
   * The **last** day of an all-day entry, inclusive (the file's `DTEND` is the day after, as RFC 5545 requires), or the
   * moment a timed entry ends. Omitted, an all-day entry is the one day and a timed entry has no length.
   */
  end?: string | Date | number;
  description?: string;
  url?: string;
}

export interface Calendar {
  /** `PRODID`: who wrote the file, as `-//Organisation//Product//EN`. */
  productId: string;
  /** Shown by clients as the subscribed calendar's name (`X-WR-CALNAME`). */
  name: string;
  description?: string;
  /**
   * `DTSTAMP`, which every entry must carry. Fixed by the caller rather than the time of writing, so the same entries
   * always make the same file and a generated feed can be compared with the one committed.
   */
  stamp: Date | number;
  entries: CalendarEntry[];
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const MAX_OCTETS = 75;

/** The whole file, CRLF line endings and folding included. */
export function icsCalendar(calendar: Calendar): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${calendar.productId}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsText(calendar.name)}`,
    ...(calendar.description ? [`X-WR-CALDESC:${icsText(calendar.description)}`] : []),
    ...calendar.entries.flatMap((entry) => entryLines(entry, utcStamp(calendar.stamp))),
    'END:VCALENDAR'
  ];

  return lines.map(foldIcsLine).join('');
}

function entryLines(entry: CalendarEntry, stamp: string): string[] {
  if (!entry.uid || !entry.summary) {
    throw new Error(`A calendar entry needs a uid and a summary: ${JSON.stringify(entry)}`);
  }

  return [
    'BEGIN:VEVENT',
    `UID:${entry.uid}`,
    `DTSTAMP:${stamp}`,
    ...when(entry),
    `SUMMARY:${icsText(entry.summary)}`,
    ...(entry.description ? [`DESCRIPTION:${icsText(entry.description)}`] : []),
    ...(entry.url ? [`URL:${entry.url}`] : []),
    'END:VEVENT'
  ];
}

function when(entry: CalendarEntry): string[] {
  const allDay = typeof entry.start === 'string' && DATE_ONLY.test(entry.start);
  const endAllDay = typeof entry.end === 'string' && DATE_ONLY.test(entry.end);

  if (entry.end !== undefined && allDay !== endAllDay) {
    throw new Error(`${entry.uid}: its start and end must both be dates or both be moments, not one of each`);
  }

  if (allDay) {
    const start = calendarDay(entry.start as string, entry.uid);
    const last = entry.end === undefined ? start : calendarDay(entry.end as string, entry.uid);

    if (last < start) {
      throw new Error(`${entry.uid}: its last day, ${entry.end}, is before its first, ${entry.start}`);
    }

    return [`DTSTART;VALUE=DATE:${basicDate(start)}`, `DTEND;VALUE=DATE:${basicDate(addDay(last))}`];
  }

  const start = moment(entry.start, entry.uid);

  if (entry.end === undefined) {
    return [`DTSTART:${utcStamp(start)}`];
  }

  const end = moment(entry.end, entry.uid);

  if (end < start) {
    throw new Error(`${entry.uid}: it ends, ${entry.end}, before it starts, ${entry.start}`);
  }

  return [`DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(end)}`];
}

/** A `YYYY-MM-DD` date as UTC midnight, refusing a date that does not exist (`2026-02-30`). */
function calendarDay(value: string, uid: string): number {
  const [, year, month, day] = value.match(DATE_ONLY) as RegExpMatchArray;
  const time = Date.UTC(Number(year), Number(month) - 1, Number(day));

  if (new Date(time).toISOString().slice(0, 10) !== value) {
    throw new Error(`${uid}: ${value} is not a date`);
  }

  return time;
}

function moment(value: string | Date | number, uid: string): number {
  if (typeof value === 'string' && !WITH_ZONE.test(value)) {
    throw new Error(
      `${uid}: ${value} is neither a date (YYYY-MM-DD) nor a moment that says its zone (2026-10-02T19:00:00-05:00)`
    );
  }

  const time = value instanceof Date ? value.getTime() : typeof value === 'number' ? value : Date.parse(value);

  if (!Number.isFinite(time)) {
    throw new Error(`${uid}: ${String(value)} is not a moment`);
  }

  return time;
}

function addDay(time: number): number {
  return time + 24 * 60 * 60 * 1000;
}

/** `20260506`. */
function basicDate(time: number): string {
  return new Date(time).toISOString().slice(0, 10).replace(/-/g, '');
}

/** `20260506T190000Z`. */
function utcStamp(time: Date | number): string {
  const iso = new Date(time).toISOString();

  return `${iso.slice(0, 19).replace(/[-:]/g, '')}Z`;
}

/** A TEXT value: backslash, semicolon, comma and newline escaped (RFC 5545, 3.3.11). */
export function icsText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/**
 * One content line, folded to 75 octets and ended with CRLF (RFC 5545, 3.1). Folding counts UTF-8 bytes, not
 * characters, and never splits a character: an accented name split mid-character is a broken file to a strict client.
 */
export function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = '';
  let octets = 0;

  for (const character of line) {
    const size = encoder.encode(character).length;
    // A continuation line starts with a space, which counts towards its 75.
    const limit = parts.length === 0 ? MAX_OCTETS : MAX_OCTETS - 1;

    if (octets + size > limit) {
      parts.push(current);
      current = '';
      octets = 0;
    }

    current += character;
    octets += size;
  }

  parts.push(current);

  return parts.map((part, index) => (index === 0 ? part : ` ${part}`)).join('\r\n') + '\r\n';
}

/**
 * What a strict client would refuse in a file, or `[]`. Checks what `icsCalendar` is responsible for - CRLF endings,
 * folding, one calendar, every entry's required properties, an end after its start - so a test can ask the output
 * rather than look for a date in a string.
 */
export function icsProblems(text: string): string[] {
  const problems: string[] = [];
  const encoder = new TextEncoder();

  if (!text.endsWith('\r\n')) {
    problems.push('the file does not end with CRLF');
  }

  const physical = text.split('\r\n').slice(0, -1);

  physical.forEach((line, index) => {
    if (line.includes('\n') || line.includes('\r')) {
      problems.push(`line ${index + 1} has a bare LF or CR`);
    }

    if (encoder.encode(line).length > MAX_OCTETS) {
      problems.push(`line ${index + 1} is longer than ${MAX_OCTETS} octets`);
    }
  });

  const lines = physical.reduce<string[]>((unfolded, line) => {
    if (line.startsWith(' ') && unfolded.length) {
      unfolded[unfolded.length - 1] += line.slice(1);
    } else {
      unfolded.push(line);
    }

    return unfolded;
  }, []);

  if (lines[0] !== 'BEGIN:VCALENDAR' || lines[lines.length - 1] !== 'END:VCALENDAR') {
    problems.push('the file is not one VCALENDAR');
  }

  for (const required of ['VERSION:2.0', 'PRODID:']) {
    if (!lines.some((line) => line.startsWith(required))) {
      problems.push(`the calendar has no ${required.replace(':', '')}`);
    }
  }

  let entry: Map<string, string> | null = null;
  const uids = new Set<string>();

  lines.forEach((line, index) => {
    if (!/^[A-Z][A-Z0-9-]*[;:]/.test(line)) {
      problems.push(`line ${index + 1} is not a property: ${line.slice(0, 40)}`);
      return;
    }

    if (line === 'BEGIN:VEVENT') {
      if (entry) {
        problems.push(`line ${index + 1} opens an entry inside another`);
      }

      entry = new Map();
      return;
    }

    if (line === 'END:VEVENT') {
      if (!entry) {
        problems.push(`line ${index + 1} closes an entry that was not opened`);
      } else {
        problems.push(...entryProblems(entry, uids));
      }

      entry = null;
      return;
    }

    if (entry) {
      const name = line.match(/^[A-Z0-9-]+/)?.[0] as string;

      entry.set(name, line);
    }
  });

  if (entry) {
    problems.push('the last entry is not closed');
  }

  return problems;
}

function entryProblems(entry: Map<string, string>, uids: Set<string>): string[] {
  const problems: string[] = [];
  const uid = entry.get('UID')?.slice(4) ?? '(no UID)';

  for (const required of ['UID', 'DTSTAMP', 'DTSTART', 'SUMMARY']) {
    if (!entry.has(required)) {
      problems.push(`${uid} has no ${required}`);
    }
  }

  if (uids.has(uid)) {
    problems.push(`${uid} is used twice`);
  }

  uids.add(uid);

  const start = entry.get('DTSTART');
  const end = entry.get('DTEND');

  if (start && end) {
    const startValue = start.slice(start.indexOf(':') + 1);
    const endValue = end.slice(end.indexOf(':') + 1);
    const allDay = start.startsWith('DTSTART;VALUE=DATE:');

    if (allDay !== end.startsWith('DTEND;VALUE=DATE:')) {
      problems.push(`${uid} mixes a date and a moment`);
    } else if (allDay ? !(endValue > startValue) : endValue < startValue) {
      problems.push(`${uid} ends before it starts`);
    }

    if (!(allDay ? /^\d{8}$/ : /^\d{8}T\d{6}Z$/).test(startValue)) {
      problems.push(`${uid} has a malformed DTSTART`);
    }
  }

  return problems;
}
