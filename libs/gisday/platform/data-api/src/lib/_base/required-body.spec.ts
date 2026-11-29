import { Type } from '@nestjs/common';

import { ClassModule } from '../class/class.module';
import { RsvpTypeModule } from '../rsvp-type/rsvp-type.module';
import { SeasonModule } from '../season/season.module';
import { SpeakerRoleModule } from '../speaker-role/speaker-role.module';
import { SpeakerModule } from '../speaker/speaker.module';
import { SponsorModule } from '../sponsor/sponsor.module';
import { SubmissionTypeModule } from '../submission-type/submission-type.module';
import { TagModule } from '../tag/tag.module';
import { UniversityModule } from '../university/university.module';
import { UserClassModule } from '../user-class/user-class.module';
import { UserRsvpModule } from '../user-rsvp/user-rsvp.module';
import { UserSubmissionModule } from '../user-submission/user-submission.module';
import { serveModule } from './stubbed-module';

/** What the row needs to be for the request to reach the line that read the body; undefined when nothing must exist. */
const EXISTS = { guid: 'g-1', name: 'x', active: true, days: [] };

// A request with no body, or with a list field that is not a list, each answered 500 "Internal server error" (#3944).
const CASES: Array<[string, Type<unknown>, string, string, unknown, string, typeof EXISTS?]> = [
  ['PATCH a tag with no body', TagModule, 'PATCH', '/tags/g-1', undefined, 'A request body is required.'],
  [
    'PATCH a submission type with no body',
    SubmissionTypeModule,
    'PATCH',
    '/submission-types/g-1',
    undefined,
    'A request body is required.'
  ],
  ['PATCH an RSVP type with no body', RsvpTypeModule, 'PATCH', '/rsvp-types/g-1', undefined, 'A request body is required.'],
  [
    'PATCH a university with no body',
    UniversityModule,
    'PATCH',
    '/universities/g-1',
    undefined,
    'A request body is required.'
  ],
  ['PATCH a class with no body', ClassModule, 'PATCH', '/classes/g-1', undefined, 'A request body is required.'],
  ['PATCH a sponsor with no body', SponsorModule, 'PATCH', '/sponsors/g-1', undefined, 'A request body is required.'],
  [
    'POST a submission type with no body',
    SubmissionTypeModule,
    'POST',
    '/submission-types',
    undefined,
    'A request body is required.'
  ],
  ['POST an RSVP type with no body', RsvpTypeModule, 'POST', '/rsvp-types', undefined, 'A request body is required.'],
  ['POST a university with no body', UniversityModule, 'POST', '/universities', undefined, 'A request body is required.'],
  ['POST a sponsor with no body', SponsorModule, 'POST', '/sponsors', undefined, 'A request body is required.'],
  ['POST a tag with no body', TagModule, 'POST', '/tags', undefined, 'A request body is required.'],
  ['POST a class with no body', ClassModule, 'POST', '/classes', undefined, 'A request body is required.'],
  ['POST a class sign-up with no body', UserClassModule, 'POST', '/user-classes', undefined, 'A request body is required.'],
  ['POST an RSVP with no body', UserRsvpModule, 'POST', '/rsvps', undefined, 'A request body is required.'],
  [
    'POST a submission with no body',
    UserSubmissionModule,
    'POST',
    '/user-submissions',
    undefined,
    'A request body is required.'
  ],
  ['POST tags in bulk with no list', TagModule, 'POST', '/tags/bulk', {}, 'tags must be a list.'],
  ['POST speaker roles in bulk with no list', SpeakerRoleModule, 'POST', '/speaker-roles/bulk', {}, 'roles must be a list.'],
  ['POST speakers in bulk with no list', SpeakerModule, 'POST', '/speakers/bulk', {}, 'speakers must be a list.', EXISTS],
  [
    'PATCH a season with days that are not a list',
    SeasonModule,
    'PATCH',
    '/seasons/g-1',
    { days: 'x' },
    'days must be a list.',
    EXISTS
  ]
];

describe('a request the API cannot read (#3944)', () => {
  it.each(CASES)('%s answers 400 naming what is wrong', async (_name, module, method, path, body, message, row) => {
    const server = await serveModule(module, row);

    try {
      const answer = await server.send(method, path, body);

      expect({ status: answer.status, message: (answer.body as { message?: unknown } | null)?.message }).toEqual({
        status: 400,
        message
      });
    } finally {
      await server.close();
    }
  });

  it('still takes a well-formed list', async () => {
    const server = await serveModule(TagModule);

    try {
      expect((await server.send('POST', '/tags/bulk', { tags: [{ name: 'Remote sensing' }] })).status).toBe(201);
    } finally {
      await server.close();
    }
  });
});
