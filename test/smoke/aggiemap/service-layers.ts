import type { APIRequestContext } from '@playwright/test';
import { countFeatures } from '../../../libs/common/utils/database/src/lib/feature-count';

/** What a layer's own metadata says, the part the consistency checks read. */
export interface LayerMetadata {
  name?: string;
  objectIdField?: string;
  displayField?: string;
  fields?: Array<{ name: string }>;
  serviceItemId?: string;
  error?: unknown;
}

/** One layer of a hosted service and the metadata it published. */
export interface ServiceLayer {
  url: string;
  id: number;
  metadata: LayerMetadata | null;
}

/** The checks, named as they appear in `allowedServiceMetadataFailures` keys. */
export type MetadataCheck = 'objectIdField' | 'displayField' | 'countQuery';

export interface MetadataProblem {
  check: MetadataCheck;
  message: string;
}

/** The layer endpoints a service URL stands for: itself when it names a layer, otherwise each leaf layer of its service. */
export async function layerUrlsOf(request: APIRequestContext, url: string): Promise<string[]> {
  if (/\/(MapServer|FeatureServer)\/\d+$/.test(url)) {
    return [url];
  }

  const root = await (await request.get(`${url}?f=json`, { timeout: 30_000 })).json();

  return ((root.layers ?? []) as Array<{ id: number; subLayerIds?: number[] | null }>)
    .filter((layer) => !layer.subLayerIds?.length)
    .map((layer) => `${url}/${layer.id}`);
}

const cache = new Map<string, Promise<ServiceLayer[]>>();

/**
 * Each layer of a service with its metadata. Asked for once per worker, so the specs that read the same
 * service (`portal-renderers.spec.ts`, `service-metadata.spec.ts`) share the request.
 */
export function serviceLayers(request: APIRequestContext, url: string): Promise<ServiceLayer[]> {
  if (!cache.has(url)) {
    cache.set(
      url,
      (async () => {
        const layerUrls = await layerUrlsOf(request, url).catch(() => [] as string[]);

        return Promise.all(
          layerUrls.map(async (layerUrl) => ({
            url: layerUrl,
            id: Number(layerUrl.split('/').pop()),
            metadata: (await (
              await request.get(`${layerUrl}?f=json`, { timeout: 30_000 })
            )
              .json()
              .catch(() => null)) as LayerMetadata | null
          }))
        );
      })()
    );
  }

  return cache.get(url) as Promise<ServiceLayer[]>;
}

/**
 * The inconsistencies in what a layer says about its own fields (#2510). Field names compare without regard to
 * case, as the portal renderer check does: the service itself is not strict about it.
 */
export function metadataProblems(metadata: LayerMetadata | null): MetadataProblem[] {
  if (!metadata || metadata.error) {
    return [];
  }

  const names = new Set((metadata.fields ?? []).map((field) => field.name.toLowerCase()));
  const problems: MetadataProblem[] = [];

  if (metadata.objectIdField && !names.has(metadata.objectIdField.toLowerCase())) {
    problems.push({
      check: 'objectIdField',
      message: `objectIdField "${metadata.objectIdField}" is not one of its fields`
    });
  }

  if (metadata.displayField && !names.has(metadata.displayField.toLowerCase())) {
    problems.push({
      check: 'displayField',
      message: `displayField "${metadata.displayField}" is not one of its fields`
    });
  }

  return problems;
}

/** Why the simplest query fails, or null when the layer answers it. An error can arrive with a 200 status. */
export function countQueryProblem(response: { ok: boolean; status: number; body: unknown }): MetadataProblem | null {
  const body = response.body as { count?: unknown; error?: { code?: number; message?: string } } | null;

  if (body?.error) {
    return {
      check: 'countQuery',
      message: `the where=1=1 count returned error ${body.error.code}: ${body.error.message}`
    };
  }

  if (!response.ok) {
    return { check: 'countQuery', message: `the where=1=1 count returned HTTP ${response.status}` };
  }

  if (typeof body?.count !== 'number') {
    return { check: 'countQuery', message: 'the where=1=1 count returned no count' };
  }

  return null;
}

/** The GIS server's own refusals of a count, which it gives about one count query in a hundred, at random (#2616). */
const COUNT_REFUSAL = /Unable to complete operation|Error performing query operation/i;

/**
 * The `objectIdField` a layer publishes, read from its metadata when a caller has not already read it. Only asked for
 * after an ids count fails (`countFeatures`), so it costs nothing on a layer that answers.
 */
function objectIdFieldOf(
  request: Pick<APIRequestContext, 'get'>,
  layer: string,
  metadata?: Pick<LayerMetadata, 'objectIdField'> | null
): () => Promise<string | undefined> {
  return async () => {
    if (metadata) {
      return metadata.objectIdField;
    }

    try {
      const body = await (await request.get(`${layer}?f=json`, { timeout: 30_000 })).json();

      // A layer whose metadata cannot be read is treated as one that has ids, so its count error is still reported.
      return typeof body?.objectIdField === 'string' ? body.objectIdField : body?.error ? 'unknown' : undefined;
    } catch {
      return 'unknown';
    }
  };
}

/**
 * Asks `layer` for its count, `where=1=1`, and asks once more, two seconds later, when the server refuses it or does
 * not answer within 30 seconds (#2616).
 *
 * Refusals come at random layers, about one count in a hundred, as HTTP 200 with the error in the body: measured on
 * 23 November 2026 as 7 of 638 counts across the campus basemap's 58 layers, no layer twice. Checks that ask dozens of
 * counts failed most nights on that alone, two of the release tier's 18 failures on 23 November among them (#3355). The
 * same night a count of layer 19 simply went unanswered for 30 seconds, and answered at once when asked again. A layer
 * that is really broken refuses, or does not answer, twice, and is still reported.
 *
 * Counted by ids, or by `returnCountOnly` on a layer that publishes no `objectIdField` (`countFeatures`, #4147). Such a
 * layer refuses every ids query with the same words as the random refusal, so without that it would be asked twice
 * and reported every run. Pass the layer's `metadata` when it has already been read.
 */
export async function askCount(
  request: Pick<APIRequestContext, 'get'>,
  layer: string,
  pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
  metadata?: Pick<LayerMetadata, 'objectIdField'> | null
): Promise<{ ok: boolean; status: number; body: unknown }> {
  for (let attempt = 1; ; attempt++) {
    let last = { ok: false, status: 0 };
    let body: unknown;

    try {
      body = await countFeatures(
        async (params) => {
          const response = await request.get(`${layer}/query`, { params, timeout: 30_000, failOnStatusCode: false });

          last = { ok: response.ok(), status: response.status() };

          return response.json().catch(() => null);
        },
        objectIdFieldOf(request, layer, metadata)
      );
    } catch (error) {
      if (attempt >= 2 || !/Timeout/i.test(String((error as Error)?.message ?? error))) {
        throw error;
      }

      await pause(2_000);
      continue;
    }

    const answer = { ...last, body };
    const message = (body as { error?: { message?: string } } | null)?.error?.message ?? '';

    if (attempt >= 2 || !COUNT_REFUSAL.test(message)) {
      return answer;
    }

    await pause(2_000);
  }
}

/**
 * How many of `layer`'s features match `where`, or null when the service will not say. Counted by ids, as every count
 * in this suite is: `returnCountOnly` is answered with a wrong 0 about one time in seven by some of Transportation's
 * production services, which nothing downstream could tell from an empty layer (#4147). A layer that publishes no
 * `objectIdField` has no ids to give, and is counted with `returnCountOnly` (`countFeatures`).
 */
export async function countWhere(
  request: Pick<APIRequestContext, 'get'>,
  layer: string,
  where: string
): Promise<number | null> {
  try {
    const answer = (await countFeatures(
      async (params) => (await request.get(`${layer}/query`, { params, timeout: 30_000 })).json(),
      objectIdFieldOf(request, layer),
      where
    )) as { count?: unknown } | null;

    return typeof answer?.count === 'number' ? answer.count : null;
  } catch {
    return null;
  }
}
