import { BadRequestException, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { JwtGuard, PermissionsGuard } from '@tamu-gisc/common/nest/auth';
import { Season } from '@tamu-gisc/gisday/platform/data-api';

import { CompetitionForm, CompetitionSeason } from '../entities/all.entities';

import { FormController } from './form.controller';
import { FormService } from './form.service';

/**
 * #3495: Express 5 leaves the body undefined when nothing is sent. Saving a form without one is refused as a bad request,
 * not a 500 from reading the form of nothing.
 */
describe('FormController, a request with no body', () => {
  let controller: FormController;

  beforeEach(() => {
    const competitionSeason = { guid: 'cs-2026', form: { guid: 'f-1' }, save: vi.fn() };

    const service = new FormService(
      { create: vi.fn((values) => values) } as never,
      {
        findOne: vi.fn(({ where }) => Promise.resolve(where.form ? competitionSeason : null)),
        create: vi.fn()
      } as never,
      { findOne: vi.fn(() => Promise.resolve({ guid: 's-2026', active: true })) } as never
    );

    controller = new FormController(service);
  });

  it('PATCH competitions/forms/:guid answers 400', async () => {
    await expect(controller.updateSeasonForm(undefined, { guid: 'f-1' })).rejects.toBeInstanceOf(BadRequestException);
  });

  it('POST competitions/forms/active answers 400', async () => {
    await expect(controller.insertFormForActiveSeason(undefined)).rejects.toBeInstanceOf(BadRequestException);
  });
});

/** #3947: a second form for the active season is the caller's conflict, not a server error. */
describe('FormController, a form for a season that already has one', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [FormController],
      providers: [
        FormService,
        { provide: getRepositoryToken(CompetitionForm), useValue: { create: vi.fn((values) => values) } },
        {
          provide: getRepositoryToken(CompetitionSeason),
          useValue: { findOne: vi.fn(() => Promise.resolve({ guid: 'cs-2026' })), create: vi.fn() }
        },
        {
          provide: getRepositoryToken(Season),
          useValue: { findOne: vi.fn(() => Promise.resolve({ guid: 's-2026', active: true })) }
        }
      ]
    })
      .overrideGuard(JwtGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
  });

  afterAll(async () => {
    app.getHttpServer().closeAllConnections();
    await app.close();
  });

  it('POST competitions/forms/active answers 409', async () => {
    const res = await fetch(`${await app.getUrl()}/competitions/forms/active`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ source: 's', model: [{ isDiscriminator: true }] })
    });

    expect({ status: res.status, message: (await res.json()).message }).toEqual({
      status: 409,
      message: 'Competition season already exists.'
    });
  });
});
