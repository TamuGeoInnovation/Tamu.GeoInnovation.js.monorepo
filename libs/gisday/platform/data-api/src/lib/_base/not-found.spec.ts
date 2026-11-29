import { Type } from '@nestjs/common';

import { AssetsModule } from '../assets/assets.module';
import { ClassModule } from '../class/class.module';
import { EventBroadcastModule } from '../event-broadcast/event-broadcast.module';
import { EventLocationModule } from '../event-location/event-location.module';
import { EventModule } from '../event/event.module';
import { OrganizationModule } from '../organization/organization.module';
import { PlaceModule } from '../place/place.module';
import { RsvpTypeModule } from '../rsvp-type/rsvp-type.module';
import { SeasonDayModule } from '../season-day/season-day.module';
import { SeasonModule } from '../season/season.module';
import { SpeakerModule } from '../speaker/speaker.module';
import { SponsorModule } from '../sponsor/sponsor.module';
import { SubmissionTypeModule } from '../submission-type/submission-type.module';
import { TagModule } from '../tag/tag.module';
import { UniversityModule } from '../university/university.module';
import { UserRsvpModule } from '../user-rsvp/user-rsvp.module';
import { UserSubmissionModule } from '../user-submission/user-submission.module';
import { serveModule } from './stubbed-module';

// Each answered 200 with an empty body for a guid nothing has, so a caller could not tell "not there" from "there and
// empty" (#3952).
const FIXED: Array<[string, Type<unknown>]> = [
  ['classes', ClassModule],
  ['event-broadcasts', EventBroadcastModule],
  ['event-locations', EventLocationModule],
  ['organizations', OrganizationModule],
  ['places', PlaceModule],
  ['rsvp-types', RsvpTypeModule],
  ['season-days', SeasonDayModule],
  ['speakers', SpeakerModule],
  ['sponsors', SponsorModule],
  ['submission-types', SubmissionTypeModule],
  ['tags', TagModule],
  ['universities', UniversityModule],
  ['rsvps', UserRsvpModule]
];

// Already answered 404 through their own services' NotFoundException, and must go on doing so. `users/:guid` and
// `user-classes/:guid` answer 501 whatever the guid and look nothing up, so they are not here.
const ALREADY: Array<[string, Type<unknown>]> = [
  ['assets', AssetsModule],
  ['events', EventModule],
  ['seasons', SeasonModule],
  ['user-submissions', UserSubmissionModule]
];

describe('GET by a guid nothing has answers 404 (#3952)', () => {
  it.each(FIXED)('/%s/:guid names the guid', async (prefix, module) => {
    const served = await serveModule(module);

    try {
      const { status, body } = await served.send('GET', `/${prefix}/no-such-guid`);

      expect({ status, message: body?.message }).toEqual({ status: 404, message: 'Nothing has the guid no-such-guid.' });
    } finally {
      await served.close();
    }
  });

  it.each(ALREADY)('/%s/:guid', async (prefix, module) => {
    const served = await serveModule(module);

    try {
      expect((await served.send('GET', `/${prefix}/no-such-guid`)).status).toBe(404);
    } finally {
      await served.close();
    }
  });

  it.each(FIXED)('/%s/:guid still answers what it finds', async (prefix, module) => {
    const served = await serveModule(module, { guid: 'g-1', name: 'x', days: [] });

    try {
      const { status, body } = await served.send('GET', `/${prefix}/g-1`);

      expect({ status, guid: body?.guid }).toEqual({ status: 200, guid: 'g-1' });
    } finally {
      await served.close();
    }
  });
});
