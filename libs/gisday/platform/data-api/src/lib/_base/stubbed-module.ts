import 'reflect-metadata';
import { ExecutionContext, INestApplication, Type, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { JwtGuard, PermissionsGuard } from '@tamu-gisc/common/nest/auth';

/**
 * A module's own controllers and providers, served through Nest's real routing and pipes, with every repository and
 * outside service stubbed, so a spec can send a request a route did not expect and see what it answers (#3944). The
 * stubs find nothing unless `row` is given, when every lookup finds a copy of it. Signed in as `u-1`, with every
 * permission. Not exported from the library: only specs import it, as `memory-table.ts`.
 *
 * A stub can answer a 500 of its own: a module whose controller needs a guard, interceptor or service the stubs cannot
 * stand in for fails before the route runs (the speaker edits' photo did, in #3948). So prove a red against the error
 * the route logs, not only its status, and build such a module by hand.
 */
export async function serveModule(module: Type<unknown>, row?: Record<string, unknown>) {
  const controllers = Reflect.getMetadata('controllers', module) ?? [];
  const providers = Reflect.getMetadata('providers', module) ?? [];
  const compiled = await Test.createTestingModule({ controllers, providers })
    .useMocker(() => stub(row))
    .overrideGuard(JwtGuard)
    .useValue({
      canActivate: (context: ExecutionContext) => {
        context.switchToHttp().getRequest().user = { sub: 'u-1', permissions: [] };
        return true;
      }
    })
    .overrideGuard(PermissionsGuard)
    .useValue({ canActivate: () => true })
    .compile();

  const app: INestApplication = compiled.createNestApplication({ logger: false });
  // As apps/gisday-nest/src/main.ts sets it.
  app.useGlobalPipes(new ValidationPipe({ forbidUnknownValues: true, whitelist: true }));
  await app.listen(0, '127.0.0.1');
  const url = await app.getUrl();

  return {
    app,
    /** Sends `body` as JSON, or no body at all when it is undefined. */
    send: async (method: string, path: string, body?: unknown) => {
      const response = await fetch(url + path, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body)
      });

      return { status: response.status, body: await response.json().catch(() => null) };
    },
    close: async () => {
      app.getHttpServer().closeAllConnections();
      await app.close();
    }
  };
}

/** A repository, or any service, that answers every call: lookups find `row` or nothing, writes return what they got. */
function stub(row?: Record<string, unknown>): unknown {
  const found = async () => (row ? { ...row } : null);
  const calls: Record<string, unknown> = {
    find: async () => (row ? [{ ...row }] : []),
    findBy: async () => (row ? [{ ...row }] : []),
    findOne: found,
    findOneBy: found,
    count: async () => (row ? 1 : 0),
    create: (value: unknown) => value,
    save: async (value: unknown) => value,
    insert: async () => ({}),
    update: async () => ({ affected: 1 }),
    delete: async () => ({ affected: 0 }),
    remove: async (value: unknown) => value,
    createQueryBuilder: () => queryBuilder(row)
  };
  const self: unknown = new Proxy(
    {},
    {
      get: (_target, name) => {
        // Not a promise, so `await stub` is the stub.
        if (name === 'then') {
          return undefined;
        }

        // A transaction's manager is the same stub, and so is any repository it hands out.
        if (name === 'manager') {
          return new Proxy(
            {},
            {
              get: (_m, call) =>
                call === 'transaction'
                  ? async (...args: Array<unknown>) => (args[args.length - 1] as (m: unknown) => unknown)(self)
                  : call === 'getRepository' || call === 'withRepository'
                    ? () => self
                    : (self as Record<string | symbol, unknown>)[call]
            }
          );
        }

        if (name === 'getRepository' || name === 'withRepository') {
          return () => self;
        }

        return name in calls ? calls[name as string] : async () => null;
      }
    }
  );

  return self;
}

function queryBuilder(row?: Record<string, unknown>): unknown {
  const results: Record<string, unknown> = {
    getOne: row ? { ...row } : null,
    getMany: row ? [{ ...row }] : [],
    getRawMany: [],
    getRawOne: null,
    getCount: row ? 1 : 0,
    getManyAndCount: [row ? [{ ...row }] : [], row ? 1 : 0],
    execute: {}
  };
  const builder: unknown = new Proxy(
    function () {
      return undefined;
    },
    {
      get: (_target, name) =>
        name === 'then' ? undefined : name in results ? async () => results[name as string] : () => builder
    }
  );

  return builder;
}
