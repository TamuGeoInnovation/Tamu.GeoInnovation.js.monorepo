import { AddressInfo } from 'node:net';

import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { MailroomAttachment, MailroomEmail, MailroomReject } from '@tamu-gisc/mailroom/common';

import { EmailController } from '../email/email.controller';
import { EmailService } from '../email/email.service';
import { Mailer } from '../mailer/mailer.util';
import { parseCallers } from './callers';
import { CallerGuard } from './caller.guard';

const SEND = 's'.repeat(40);
const MANAGE = 'm'.repeat(40);
const CALLERS = `site:send:${SEND},operator:manage:${MANAGE}`;

/** Every route over real HTTP, with and without a caller's key (#4032). */
describe('who may call mailroom', () => {
  let app: INestApplication;
  let base: string;
  let before: string | undefined;

  const service = {
    getAllEmails: vi.fn().mockResolvedValue([]),
    getEmail: vi.fn().mockResolvedValue({}),
    deleteEmail: vi.fn().mockResolvedValue(true)
  };
  const logged = vi.fn().mockResolvedValue({});
  const sendMail = vi.fn().mockResolvedValue({ accepted: ['someone@tamu.edu'], rejected: [] });

  beforeAll(async () => {
    before = process.env.MAILROOM_CALLERS;
    process.env.MAILROOM_CALLERS = CALLERS;
    (Mailer as unknown as { transporter: unknown }).transporter = { sendMail };

    const module = await Test.createTestingModule({
      controllers: [EmailController],
      providers: [
        { provide: EmailService, useValue: service },
        // The interceptor's and filter's repositories. The compiler here may not emit constructor types, so the guard
        // is given its Reflector by hand.
        { provide: CallerGuard, useFactory: () => new CallerGuard(new Reflector()) },
        ...[MailroomEmail, MailroomAttachment, MailroomReject].map((entity) => ({
          provide: getRepositoryToken(entity),
          useValue: { create: () => ({ save: logged }) }
        }))
      ]
    })
      .overrideGuard(CallerGuard)
      .useValue(new CallerGuard(new Reflector()))
      .compile();

    app = module.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
    base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await app?.close();
    if (before === undefined) {
      delete process.env.MAILROOM_CALLERS;
    } else {
      process.env.MAILROOM_CALLERS = before;
    }
  });

  beforeEach(() => vi.clearAllMocks());

  const mail = JSON.stringify({ from: 'site@tamu.edu', to: 'someone@tamu.edu', subject: 'Hello', text: 'Plain' });

  const call = async (method: string, path: string, authorization?: string) => {
    const headers: Record<string, string> = authorization ? { authorization } : {};
    const post = method === 'POST';
    const answer = await fetch(`${base}${path}`, {
      method,
      headers: post && path === '/' ? { ...headers, 'content-type': 'application/json' } : headers,
      body: post ? (path === '/' ? mail : form()) : undefined
    });

    return answer.status;
  };

  const form = () => {
    const body = new FormData();
    Object.entries(JSON.parse(mail)).forEach(([key, value]) => body.append(key, value as string));
    return body;
  };

  const touched = () =>
    [sendMail, service.getAllEmails, service.getEmail, service.deleteEmail].reduce((n, f) => n + f.mock.calls.length, 0);

  /** Nothing about a refused request reaches the database either. */
  const nothingHappened = () => {
    expect(touched()).toBe(0);
    expect(logged).not.toHaveBeenCalled();
  };

  const routes = [
    ['POST', '/', 'send'],
    ['POST', '/form', 'send'],
    ['GET', '/all', 'manage'],
    ['GET', '/1', 'manage'],
    ['DELETE', '/1', 'manage']
  ];

  it.each(routes)('%s %s is refused without a key, and does nothing', async (method, path) => {
    expect(await call(method, path)).toBe(401);
    nothingHappened();
  });

  it.each(routes)('%s %s is refused with a key nobody holds', async (method, path) => {
    expect(await call(method, path, `Bearer ${'x'.repeat(40)}`)).toBe(401);
    expect(await call(method, path, SEND)).toBe(401);
    nothingHappened();
  });

  it.each(routes)('%s %s needs the %s scope, not the other', async (method, path, scope) => {
    const [right, wrong] = scope === 'send' ? [SEND, MANAGE] : [MANAGE, SEND];

    expect(await call(method, path, `Bearer ${wrong}`)).toBe(403);
    nothingHappened();

    expect(await call(method, path, `Bearer ${right}`)).toBeLessThan(300);
    expect(touched()).toBe(1);
  });

  it('answers the health route to anyone', async () => {
    expect(await call('GET', '/')).toBe(200);
  });

  it('covers every route the controller has', () => {
    const handlers = Object.getOwnPropertyNames(EmailController.prototype).filter((name) => name !== 'constructor');

    expect(handlers).toHaveLength(routes.length + 1);
  });

  it('is declared on the controller itself', () => {
    expect(Reflect.getMetadata('__guards__', EmailController)).toEqual([CallerGuard]);
  });
});

describe('MAILROOM_CALLERS', () => {
  it.each([undefined, '', ' , '])('names no caller: %j', (setting) => {
    expect(() => parseCallers(setting)).toThrow(/no caller/);
  });

  it.each([`site:read:${SEND}`, `:send:${SEND}`, `site:send:${SEND}:more`, 'site', 'site:send:short', 'site:send:'])(
    'refuses %s, without repeating the key',
    (setting) => {
      expect(() => parseCallers(setting)).toThrow(/entry 1/);
      try {
        parseCallers(setting);
      } catch (e) {
        expect((e as Error).message).not.toContain(SEND);
      }
    }
  );

  it('refuses two callers with one key', () => {
    expect(() => parseCallers(`a:send:${SEND},b:manage:${SEND}`)).toThrow(/same key/);
  });

  it('keeps no key', () => {
    expect(JSON.stringify(parseCallers(CALLERS))).not.toContain(SEND);
  });
});
