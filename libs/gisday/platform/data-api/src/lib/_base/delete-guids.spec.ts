import { Type } from '@nestjs/common';

import { EventBroadcastModule } from '../event-broadcast/event-broadcast.module';
import { EventLocationModule } from '../event-location/event-location.module';
import { EventModule } from '../event/event.module';
import { OrganizationModule } from '../organization/organization.module';
import { PlaceModule } from '../place/place.module';
import { SpeakerModule } from '../speaker/speaker.module';
import { SponsorModule } from '../sponsor/sponsor.module';
import { TagModule } from '../tag/tag.module';
import { serveModule } from './stubbed-module';

// Six services override the bulk delete and lost the base's 422 for a request naming nothing; a guid that is not text
// was a 500 (#3946).
describe('a bulk delete (#3946)', () => {
  const answerTo = async (module: Type<unknown>, path: string, body: unknown) => {
    const server = await serveModule(module);

    try {
      const answer = await server.send('DELETE', path, body);

      return { status: answer.status, message: (answer.body as { message?: unknown } | null)?.message };
    } finally {
      await server.close();
    }
  };

  it.each([
    ['broadcasts', EventBroadcastModule, '/event-broadcasts'],
    ['locations', EventLocationModule, '/event-locations'],
    ['organizations', OrganizationModule, '/organizations'],
    ['places', PlaceModule, '/places'],
    ['speakers', SpeakerModule, '/speakers'],
    ['sponsors', SponsorModule, '/sponsors'],
    ['tags, which never overrode it', TagModule, '/tags']
  ])('of %s naming nothing answers 422', async (_name, module, path) => {
    expect(await answerTo(module, path, {})).toEqual({ status: 422, message: 'No entity guids provided' });
  });

  it.each([
    ['a number', 5],
    ['a list holding a number', ['g-1', 5]]
  ])('with a guid that is %s answers 400', async (_name, guid) => {
    expect(await answerTo(EventModule, '/events', { guid })).toEqual({
      status: 400,
      message: 'guid must be text or a list of text.'
    });
  });
});
