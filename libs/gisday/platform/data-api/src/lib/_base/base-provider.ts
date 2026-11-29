import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
  UnprocessableEntityException
} from '@nestjs/common';

import { Repository, DeepPartial, FindOneOptions, FindManyOptions } from 'typeorm';
import { rethrowHttp } from './rethrow-http';

/**
 * The guids a delete names: a comma-separated string or a list of them, trimmed, blanks dropped. 422 when that leaves
 * none, and 400 when what was sent is not text (#3946). Shared by the base delete and every service that overrides it,
 * which each split the string themselves and so lost both checks.
 *
 * Blank entries are dropped before the count is checked: `''.split(',')` yields `['']`, not an empty array, so a blank
 * guid used to reach the delete; and an empty list used to resolve a success for a delete that never happened.
 */
export function guidsOf(oneOrMoreEntityGuids: unknown): Array<string> {
  const list = typeof oneOrMoreEntityGuids === 'string' ? oneOrMoreEntityGuids.split(',') : (oneOrMoreEntityGuids ?? []);

  if (!Array.isArray(list) || list.some((guid) => typeof guid !== 'string')) {
    throw new BadRequestException('guid must be text or a list of text.');
  }

  const guids = (list as Array<string>).map((guid) => guid.trim()).filter((guid) => guid !== '');

  if (guids.length === 0) {
    throw new UnprocessableEntityException(null, 'No entity guids provided');
  }

  return guids;
}

/**
 * What a lookup by guid found, or a 404 naming the guid when it found nothing (#3952). Each `GET <resource>/:guid` that
 * returned the lookup as it came answered 200 with an empty body for a guid nothing has, so a caller could not tell a
 * missing record from an empty one.
 */
export function found<V>(value: V | null | undefined, guid: string): V {
  if (value === null || value === undefined) {
    throw new NotFoundException(`Nothing has the guid ${guid}.`);
  }

  return value;
}

export abstract class BaseProvider<T extends { guid: string }> {
  constructor(private readonly repo: Repository<T>) {}

  public async findOne(guidOrOptions: LookupOneOptions<T>) {
    const lookupOpts = this._makeLookupOptions(guidOrOptions);

    return this.repo.findOne(lookupOpts);
  }

  public async find(guidOrOptions?: LookupManyOptions<T>) {
    return this.repo.find(guidOrOptions === undefined ? undefined : this._makeLookupOptions(guidOrOptions));
  }

  public async create(entity: DeepPartial<T>) {
    const e = this.repo.create(entity) as DeepPartial<T>;

    return this.repo.save(e);
  }

  public async save(entity: DeepPartial<T>) {
    return this.repo.save(entity);
  }

  /**
   * Updates and entity based on the lookup options with the provided entity.
   *
   *
   * @param {(string | FindOneOptions<T>)} guidOrFindOptions The guid string or `FindOneOptions` object to use to lookup the entity.
   * @param {DeepPartial<T>} entity The entity object values used to update/create an existing entity.
   * @param {boolean} [createIfNotFound] Defines if the entity should be created if it is not found. Defaults to `false`.
   * @return {*}
   * @memberof BaseProvider
   */
  public async update(guidOrOptions: LookupOneOptions<T>, entity: DeepPartial<T>, createIfNotFound?: boolean) {
    // To avoid a coercive update due to a difference in provided guid and entity guid, we remove the guid from the entity.
    // Guid will be inherited from the existing entity, if any
    delete entity['guid'];

    const lookupOpts = this._makeLookupOptions(guidOrOptions);

    const existing = await this.repo.findOne(lookupOpts);

    if (existing) {
      const newVal = {
        ...existing,
        ...entity
      };

      return this.repo.save(newVal);
    } else if (createIfNotFound) {
      const newEntity = this.repo.create(entity) as DeepPartial<T>;

      return this.repo.save(newEntity);
    } else {
      throw new NotFoundException();
    }
  }

  /**
   * Deletes an entity based on the default `guid` property.
   *
   * Optionally, you can pass a `FindOneOptions` object to specify lookup condition.
   */
  public async deleteEntity(guidOrOptions: LookupOneOptions<T>) {
    const lookupOpts = this._makeLookupOptions(guidOrOptions);

    const entity = await this.repo.findOne(lookupOpts);

    if (entity) {
      return this.repo.remove(entity);
    } else {
      throw new NotFoundException();
    }
  }

  /**
   * Deletes multiple entities based on the default `guid` property.
   *
   * If a string is passed in, it is assumed to be a comma-separated list of guids.
   */
  public async deleteEntities(oneOrMoreEntityGuids: Array<string> | string | undefined) {
    const guids = guidsOf(oneOrMoreEntityGuids);

    try {
      // Awaited so the catch can see a failed delete; returned bare, the promise settled outside
      // this block and the catch was unreachable.
      return await this.repo.delete(guids);
    } catch (err) {
      rethrowHttp(err, new InternalServerErrorException('Could not delete entities'));
    }
  }

  private _makeLookupOptions(guidOrOptions: LookupManyOptions<T> | LookupOneOptions<T>) {
    let lookupOpts: FindOneOptions<T> | FindManyOptions<T>;

    if (typeof guidOrOptions === 'string') {
      lookupOpts = {
        where: {
          guid: guidOrOptions
        }
      } as FindOneOptions<T> | FindManyOptions<T>;
    } else {
      lookupOpts = guidOrOptions;
    }

    return lookupOpts;
  }
}

export type LookupOneOptions<U extends { guid: string }> = string | FindOneOptions<U>;
export type LookupManyOptions<U extends { guid: string }> = string | FindManyOptions<U>;
