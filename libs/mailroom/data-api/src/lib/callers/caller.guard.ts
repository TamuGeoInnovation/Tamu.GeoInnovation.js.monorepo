import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { CallerScope, findCaller, parseCallers } from './callers';

const SCOPE = 'mailroom:scope';

/** The scope a route needs, or `public` for the one route that needs none. */
export const RequiresScope = (scope: CallerScope | 'public') => SetMetadata(SCOPE, scope);

/**
 * Refuses a request that does not carry a known caller's key (#4032). A route that declares no scope is refused to
 * everyone, so one added later is closed until somebody decides who may call it.
 *
 * A guard runs before interceptors, so a refused upload is never parsed and a refused mail is never logged.
 */
@Injectable()
export class CallerGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  public canActivate(context: ExecutionContext): boolean {
    const scope = this.reflector.get<CallerScope | 'public' | undefined>(SCOPE, context.getHandler());

    if (scope === 'public') {
      return true;
    }

    const caller = findCaller(
      parseCallers(process.env.MAILROOM_CALLERS),
      context.switchToHttp().getRequest().headers.authorization
    );

    if (!caller) {
      throw new UnauthorizedException();
    }

    if (caller.scope !== scope) {
      throw new ForbiddenException();
    }

    return true;
  }
}
