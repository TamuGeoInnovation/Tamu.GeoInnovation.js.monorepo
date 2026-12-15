import { createHash, timingSafeEqual } from 'node:crypto';

/** What a caller may do: `send` mail, or `manage` the stored mail (list, read and delete it). */
export type CallerScope = 'send' | 'manage';

export interface MailroomCaller {
  name: string;
  scope: CallerScope;
  /** SHA-256 of the caller's key. The key itself is not kept. */
  keyHash: Buffer;
}

/** A key shorter than this is refused at startup: 32 characters. */
export const MINIMUM_KEY_LENGTH = 32;

const hash = (key: string) => createHash('sha256').update(key).digest();

/**
 * Reads `MAILROOM_CALLERS`: comma-separated `name:scope:key` entries, one per caller, so one caller's key can be
 * replaced or withdrawn without touching the others (#4032).
 *
 * Throws when there are none or one is malformed, so mailroom never starts open by mistake. No message carries a key.
 */
export function parseCallers(setting: string | undefined): Array<MailroomCaller> {
  const entries = (setting ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '');

  if (entries.length === 0) {
    throw new Error('MAILROOM_CALLERS names no caller.');
  }

  const callers = entries.map((entry, index) => {
    const [name, scope, key, ...rest] = entry.split(':');

    if (!name || rest.length > 0 || (scope !== 'send' && scope !== 'manage')) {
      throw new Error(`MAILROOM_CALLERS entry ${index + 1} is not name:scope:key, with send or manage as the scope.`);
    }

    if (!key || !/^[A-Za-z0-9_-]+$/.test(key) || key.length < MINIMUM_KEY_LENGTH) {
      throw new Error(
        `MAILROOM_CALLERS entry ${index + 1} needs a key of at least ${MINIMUM_KEY_LENGTH} letters, digits, - or _.`
      );
    }

    return { name, scope, keyHash: hash(key) } as MailroomCaller;
  });

  // Two callers sharing a key could not be told apart, and one shared across scopes would widen the narrower.
  if (new Set(callers.map((caller) => caller.keyHash.toString('hex'))).size !== callers.length) {
    throw new Error('MAILROOM_CALLERS gives two callers the same key.');
  }

  return callers;
}

/** The caller an `Authorization` header belongs to, or undefined. Compares in constant time. */
export function findCaller(callers: Array<MailroomCaller>, authorization: unknown): MailroomCaller | undefined {
  const match = typeof authorization === 'string' ? /^Bearer ([A-Za-z0-9_-]+)$/i.exec(authorization) : null;

  if (!match) {
    return undefined;
  }

  const offered = hash(match[1]);

  return callers.find((caller) => timingSafeEqual(caller.keyHash, offered));
}
