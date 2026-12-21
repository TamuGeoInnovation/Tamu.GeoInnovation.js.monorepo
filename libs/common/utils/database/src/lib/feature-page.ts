/**
 * Reading every feature of a layer, a page at a time.
 *
 * A layer answers at most `maxRecordCount` features to one query, and says so with
 * `exceededTransferLimit`. Asking once and taking what comes back draws short with nothing on screen
 * saying so - the fault #2127 records, where two machines in eight behind `arc.ts.tamu.edu` refuse a
 * paging request outright. So a caller that needs all of a layer pages until the service says there is
 * no more, and **an error ends the read** rather than being swallowed into a short answer.
 */

/** Features asked for in one page. Below every `maxRecordCount` these layers publish. */
export const FEATURE_PAGE_SIZE = 1000;

/** A stop, so a service that never clears `exceededTransferLimit` cannot spin forever. */
const MAX_PAGES = 100;

export type FeatureAttributes = Record<string, unknown>;

/**
 * The query parameters for one page, to send to a layer's `/query`.
 */
export function featurePageParams(
  outFields: string,
  offset: number,
  pageSize: number = FEATURE_PAGE_SIZE,
  where = '1=1'
): Record<string, string> {
  return {
    where,
    outFields,
    returnGeometry: 'false',
    resultOffset: String(offset),
    resultRecordCount: String(pageSize),
    f: 'json'
  };
}

/**
 * Whether an answer says the layer held back features this query asked for.
 */
export function featurePageExceeded(body: unknown): boolean {
  return !!body && typeof body === 'object' && (body as { exceededTransferLimit?: unknown }).exceededTransferLimit === true;
}

/**
 * The attributes of one page's features. Throws on a service error, so a caller cannot mistake a refusal
 * for an empty layer (#2127).
 */
export function featurePageAttributes(body: unknown): FeatureAttributes[] {
  if (!body || typeof body !== 'object') {
    throw new Error('The layer did not answer with a feature set.');
  }

  const answer = body as {
    error?: { message?: string; code?: number };
    features?: Array<{ attributes?: FeatureAttributes }>;
  };

  if (answer.error) {
    throw new Error(`The layer answered "${answer.error.code ?? 'error'} ${answer.error.message ?? ''}".`.trim());
  }

  if (!Array.isArray(answer.features)) {
    throw new Error('The layer did not answer with a feature set.');
  }

  return answer.features.map((feature) => feature?.attributes ?? {});
}

/**
 * Every feature's attributes, read a page at a time.
 *
 * `ask` sends one query to the layer's `/query` with the parameters it is given and resolves with the
 * parsed body. Paging stops when the service stops saying it held features back, or when a page comes
 * back short - and any error from `ask`, or any error answer, is thrown rather than returned, because a
 * directory missing half its rows looks exactly like a directory.
 */
export async function fetchAllAttributes(
  ask: (params: Record<string, string>) => Promise<unknown>,
  outFields: string,
  where = '1=1',
  pageSize: number = FEATURE_PAGE_SIZE
): Promise<FeatureAttributes[]> {
  const all: FeatureAttributes[] = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const body = await ask(featurePageParams(outFields, all.length, pageSize, where));
    const attributes = featurePageAttributes(body);

    all.push(...attributes);

    if (attributes.length === 0 || !featurePageExceeded(body)) {
      return all;
    }
  }

  return all;
}

/**
 * A text value from one of these layers, with its padding removed.
 *
 * Eleven text fields in the campus structures layer are stored padded with trailing spaces (#2736), so a
 * raw value sorts and filters wrongly and renders with a tail of blanks.
 */
export function trimAttribute(value: unknown): string {
  return typeof value === 'string' ? value.trim() : value === null || value === undefined ? '' : String(value).trim();
}
