import { mailroomRequestOptions } from './mailroom-timeout';

/** Every caller spreads these options into its request, so the key is sent from one place (#4032). */
describe('mailroomRequestOptions', () => {
  const before = process.env.MAILROOM_API_KEY;

  afterEach(() => {
    if (before === undefined) {
      delete process.env.MAILROOM_API_KEY;
    } else {
      process.env.MAILROOM_API_KEY = before;
    }
  });

  it("sends this application's key", () => {
    process.env.MAILROOM_API_KEY = 'k'.repeat(40);

    expect(mailroomRequestOptions()).toMatchObject({ headers: { authorization: `Bearer ${'k'.repeat(40)}` } });
  });

  it.each(['', undefined])('sends no header when the key is %j, as a mailroom without keys expects', (key) => {
    if (key === undefined) {
      delete process.env.MAILROOM_API_KEY;
    } else {
      process.env.MAILROOM_API_KEY = key;
    }

    expect(mailroomRequestOptions()).not.toHaveProperty('headers');
  });
});
