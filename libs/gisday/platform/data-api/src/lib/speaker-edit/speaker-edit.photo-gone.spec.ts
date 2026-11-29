import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { ExecutionContext, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { JwtGuard } from '@tamu-gisc/common/nest/auth';

import { SpeakerEditController } from './speaker-edit.controller';
import { SpeakerEditService } from './speaker-edit.service';
import { EMAIL_SENDER_TEST_PROVIDERS } from '../contact/email-sender.testing';

/**
 * #3948: a pending edit names a proposed photo whose file is no longer on disk, and reading it was a bare 500. Nest's
 * real routing, pipes and `PermissionsGuard` run, over the real service; only the token check and the tables are replaced.
 */
describe('a proposed speaker photo whose file is gone (#3948)', () => {
  const EDIT = '4f1c2a9e-6b3d-4e8a-9c1f-2d7b5e0a8c34';
  let app: INestApplication;
  let url: string;
  let appData: string;
  let previousAppData: string | undefined;
  const applySelfEdit = vi.fn();

  beforeEach(async () => {
    previousAppData = process.env.APP_DATA;
    appData = mkdtempSync(join(tmpdir(), 'speaker-photo-gone-'));
    process.env.APP_DATA = appData;
    applySelfEdit.mockReset();

    const edit = { guid: EDIT, status: 'pending', photoPath: 'speaker-edits/gone.jpg', speaker: { guid: 'sp-1' } };
    const edits = { findOne: async () => ({ ...edit }), save: async (value: unknown) => value };

    const module = await Test.createTestingModule({
      controllers: [SpeakerEditController],
      providers: [
        {
          provide: SpeakerEditService,
          useFactory: () =>
            new SpeakerEditService(
              {} as never,
              edits as never,
              {} as never,
              {} as never,
              { applySelfEdit } as never,
              {} as never,
              {} as never,
              {} as never
            )
        },
        ...EMAIL_SENDER_TEST_PROVIDERS
      ]
    })
      .overrideGuard(JwtGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          context.switchToHttp().getRequest().user = { sub: 'admin-1', permissions: ['update:speakers'] };
          return true;
        }
      })
      .compile();

    app = module.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
    url = await app.getUrl();
  });

  afterEach(async () => {
    await app.close();
    rmSync(appData, { recursive: true, force: true });
    process.env.APP_DATA = previousAppData;
  });

  it.each([
    ['shown to an admin', 'GET', 'photo'],
    ['approved', 'POST', 'approve']
  ])('answers 404 saying so when %s, and applies nothing', async (_name, method, action) => {
    const res = await fetch(`${url}/speaker-edits/${EDIT}/${action}`, { method });

    expect({ status: res.status, message: (await res.json()).message }).toEqual({
      status: 404,
      message: 'The proposed photo is no longer on file.'
    });
    expect(applySelfEdit).not.toHaveBeenCalled();
  });
});
