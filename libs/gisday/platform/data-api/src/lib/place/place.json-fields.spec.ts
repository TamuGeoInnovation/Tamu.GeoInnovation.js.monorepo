import { PlaceModule } from './place.module';
import { serveModule } from '../_base/stubbed-module';

// A place's links arrive as JSON text when the admin form sends form data; text that was not JSON was a 500 (#3945).
describe("a place's links that are not JSON (#3945)", () => {
  it.each([
    ['creating', 'POST', '/places'],
    ['updating', 'PATCH', '/places/g-1']
  ])('answer 400 naming links when %s a place', async (_name, method, path) => {
    const server = await serveModule(PlaceModule, { guid: 'g-1', name: 'Rudder Plaza' });

    try {
      const answer = await server.send(method, path, { name: 'Rudder Plaza', links: '{not json' });

      expect({ status: answer.status, message: (answer.body as { message?: unknown } | null)?.message }).toEqual({
        status: 400,
        message: 'links is not valid JSON.'
      });
    } finally {
      await server.close();
    }
  });

  it('answer 400 when the JSON is not a list', async () => {
    const server = await serveModule(PlaceModule);

    try {
      const answer = await server.send('POST', '/places', { name: 'Rudder Plaza', links: '{"label":"Map"}' });

      expect({ status: answer.status, message: (answer.body as { message?: unknown } | null)?.message }).toEqual({
        status: 400,
        message: 'links must be a list.'
      });
    } finally {
      await server.close();
    }
  });
});
