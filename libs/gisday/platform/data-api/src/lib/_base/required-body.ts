import { BadRequestException, PipeTransform } from '@nestjs/common';

/**
 * A request the API cannot read answers 400 naming what is missing, not a bare 500 (#3944).
 *
 * The bodies here are entities, interfaces or `Partial<>`s with no class-validator rules (see the class controller's note
 * on #2113), so the global `ValidationPipe` passes them through unchecked, and with Express 5 a request with no body
 * arrives as `undefined`. The first property read then threw a TypeError, which Nest answers as "Internal server error".
 */

/** The value, when it is a list; otherwise a 400 naming the field. */
export function requireList<T = unknown>(value: unknown, name: string): Array<T> {
  if (!Array.isArray(value)) {
    throw new BadRequestException(`${name} must be a list.`);
  }

  return value;
}

/** A field sent as JSON text, as form data sends lists, parsed; otherwise a 400 naming the field (#3945). */
export function parseJsonField<T = unknown>(text: string, name: string): T {
  try {
    return JSON.parse(text);
  } catch {
    throw new BadRequestException(`${name} is not valid JSON.`);
  }
}

/** `@Body(RequiredBodyPipe)`: the body, when it is an object. */
export class RequiredBodyPipe implements PipeTransform {
  public transform(value: unknown) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      throw new BadRequestException('A request body is required.');
    }

    return value;
  }
}

/** `@Body('tags', new RequiredListPipe('tags'))`: the field, when it is a list. */
export class RequiredListPipe implements PipeTransform {
  constructor(private readonly name: string) {}

  public transform(value: unknown) {
    return requireList(value, this.name);
  }
}
