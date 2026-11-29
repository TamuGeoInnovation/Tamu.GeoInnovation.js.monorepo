import { ExecutionContext, INestApplication, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { JwtGuard } from '@tamu-gisc/common/nest/auth';

import { ClassController } from './class.controller';
import { ClassProvider } from './class.provider';

/**
 * #3951: both class deletes used to start the delete and answer 200 before it ran, so a failed delete looked
 * successful and its error went to the log as an unhandled rejection. Requests go through Nest's real routing and
 * `PermissionsGuard`; only the token check is replaced, by an admin who can delete classes.
 */
describe('ClassController deletes', () => {
  let app: INestApplication;
  let url: string;
  const provider = { deleteEntities: vi.fn() };

  const send = (method: string, path: string, body?: object) =>
    fetch(`${url}/classes${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });

  beforeEach(async () => {
    provider.deleteEntities.mockReset().mockResolvedValue(undefined);

    const module = await Test.createTestingModule({
      controllers: [ClassController],
      providers: [{ provide: ClassProvider, useValue: provider }]
    })
      .overrideGuard(JwtGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          context.switchToHttp().getRequest().user = { sub: 'admin-1', permissions: ['delete:classes'] };
          return true;
        }
      })
      .compile();

    app = module.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
    url = await app.getUrl();
  });

  afterEach(async () => {
    await app?.close();
  });

  it('deletes one class by guid', async () => {
    expect((await send('DELETE', '/class-1')).status).toBe(200);
    expect(provider.deleteEntities).toHaveBeenCalledWith('class-1');
  });

  it('answers the failed delete, not 200, when the class does not exist', async () => {
    provider.deleteEntities.mockRejectedValue(new NotFoundException());

    expect((await send('DELETE', '/missing')).status).toBe(404);
  });

  it('answers the failed delete, not 200, when the body names no class', async () => {
    provider.deleteEntities.mockRejectedValue(new UnprocessableEntityException(null, 'No entity guids provided'));

    expect((await send('DELETE', '', {})).status).toBe(422);
  });
});
