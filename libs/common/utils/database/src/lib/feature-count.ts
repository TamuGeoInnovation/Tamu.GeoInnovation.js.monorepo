/**
 * How we count a layer's features: by asking for their object ids and taking the length, not with
 * `returnCountOnly`, except on a layer that has no ids to give ({@link countFeatures}).
 *
 * Transportation's joined single-layer services on production answer `returnCountOnly` with `0`, as a success,
 * about one request in seven, while the same query for ids or features is right every time: measured on
 * 8 December 2026 as 7 of 30 and 8 of 30 zeros on `TS_Events/RetireeParking/MapServer/0` and
 * `TS_Events/VendorParking/MapServer/0`, against 30 of 30 correct id lists on each (#4147). A wrong `0` cannot be
 * told from an empty layer, so a check that trusts it fails at random, or passes a layer that is really empty.
 * Asking a different question that is right every time is the fix; a retry would only hide the wrong answer.
 */

/**
 * The query parameters that count the features matching `where`, to send to a layer's `/query`.
 */
export function featureCountParams(where = '1=1'): { where: string; returnIdsOnly: 'true'; f: 'json' } {
  return { where, returnIdsOnly: 'true', f: 'json' };
}

/**
 * The number of features in an answer to {@link featureCountParams}: the length of its `objectIds`. A service answers
 * `"objectIds": null` when nothing matches, which is a count of 0.
 */
export function countObjectIds(objectIds: readonly unknown[] | null | undefined): number {
  return Array.isArray(objectIds) ? objectIds.length : 0;
}

/**
 * An answer to {@link featureCountParams} in the shape a `returnCountOnly` answer has, `{ count }`, so a caller that
 * read `.count` reads the same number. An error answer, or anything that is not an answer to an ids query, is returned
 * as it is, so it is still reported as before.
 */
export function featureCountAnswer<T>(body: T): T | { count: number } {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const answer = body as { error?: unknown; objectIds?: unknown };

  if (answer.error !== undefined || !('objectIds' in answer)) {
    return body;
  }

  if (answer.objectIds !== null && !Array.isArray(answer.objectIds)) {
    return body;
  }

  return { count: countObjectIds(answer.objectIds as unknown[] | null) };
}

/**
 * The query parameters for the one case an ids count cannot serve: a layer that publishes no `objectIdField`, so has
 * no ids to give. Only {@link countFeatures} sends them.
 */
export function countOnlyParams(where = '1=1'): { where: string; returnCountOnly: 'true'; f: 'json' } {
  return { where, returnCountOnly: 'true', f: 'json' };
}

/**
 * Counts the features of one layer that match `where`, and answers in the shape a `returnCountOnly` answer has,
 * `{ count }`, or with the service's error answer as it is.
 *
 * By ids (#4147), except on a layer that publishes no `objectIdField`. Such a layer cannot answer an ids query at all:
 * `FCOR/MapInfo_20190529/MapServer/1` and `/4` on 14 December 2026 refused it with 400 "Unable to complete
 * operation." every time, while `returnCountOnly` answered 116 and 242. So when the ids query fails, the layer's own
 * metadata is read, and only a layer with no `objectIdField` is asked for a count instead. A layer that publishes one
 * and still refuses keeps its error: that is a fault to report (#2510), or the random refusal a caller asks again
 * about (#2616), and a count must not hide either. Transportation's joined services, whose counts are the wrong ones,
 * all publish an `objectIdField`, so they are never counted.
 *
 * `ask` sends one query to the layer's `/query` with the parameters it is given and resolves with the parsed body.
 * `objectIdField` resolves with the field the layer's metadata publishes, if any; it is called only after an ids
 * query fails.
 */
export async function countFeatures(
  ask: (params: Record<string, string>) => Promise<unknown>,
  objectIdField: () => Promise<string | null | undefined>,
  where = '1=1'
): Promise<unknown> {
  const byIds = featureCountAnswer(await ask(featureCountParams(where)));

  if (!isErrorAnswer(byIds) || (await objectIdField())) {
    return byIds;
  }

  return ask(countOnlyParams(where));
}

function isErrorAnswer(body: unknown): boolean {
  return !!body && typeof body === 'object' && (body as { error?: unknown }).error !== undefined;
}
