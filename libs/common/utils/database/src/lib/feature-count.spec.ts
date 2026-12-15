import { countFeatures, countObjectIds, featureCountAnswer, featureCountParams } from './feature-count';

describe('featureCountParams (#4147)', () => {
  it('asks for ids, never for a count', () => {
    expect(featureCountParams("LotType = 'Garage'")).toEqual({
      where: "LotType = 'Garage'",
      returnIdsOnly: 'true',
      f: 'json'
    });
    expect(featureCountParams()).toEqual({ where: '1=1', returnIdsOnly: 'true', f: 'json' });
    expect(featureCountParams()).not.toHaveProperty('returnCountOnly');
  });
});

describe('countObjectIds (#4147)', () => {
  it('counts the ids, and reads no ids as none', () => {
    expect(countObjectIds([3, 5, 8])).toBe(3);
    expect(countObjectIds([])).toBe(0);
    expect(countObjectIds(null)).toBe(0);
    expect(countObjectIds(undefined)).toBe(0);
  });
});

describe('featureCountAnswer (#4147)', () => {
  it("reads an ids answer as a count answer, so a caller's `.count` is the true number", () => {
    // TS_Events/VendorParking/MapServer/0 on production, 8 December 2026: 62 ids every time.
    const ids = Array.from({ length: 62 }, (_, i) => i + 1);

    expect(featureCountAnswer({ objectIdFieldName: 'GIS.TS.ParkingLots.OBJECTID', objectIds: ids })).toEqual({ count: 62 });
  });

  it('reads `"objectIds": null`, which is how a service says nothing matched, as 0', () => {
    expect(featureCountAnswer({ objectIdFieldName: 'OBJECTID', objectIds: null })).toEqual({ count: 0 });
  });

  it('passes an error, and anything that is not an ids answer, through as it is', () => {
    const refusal = { error: { code: 400, message: 'Unable to complete operation.' } };

    expect(featureCountAnswer(refusal)).toBe(refusal);
    expect(featureCountAnswer(null)).toBeNull();
    expect(featureCountAnswer({ count: 7 })).toEqual({ count: 7 });
    expect(featureCountAnswer({ objectIds: 'not a list' })).toEqual({ objectIds: 'not a list' });
  });
});

describe('countFeatures (#4147)', () => {
  /** A layer that answers an ids query and a count query as it is told to, and records what it was asked. */
  function layer(answers: { ids: unknown; count: unknown; objectIdField: string | undefined }) {
    const asked: string[] = [];

    return {
      asked,
      ask: async (params: Record<string, string>) => {
        if (params['returnIdsOnly'] === 'true') {
          asked.push('ids');
          return answers.ids;
        }

        if (params['returnCountOnly'] === 'true') {
          asked.push('count');
          return answers.count;
        }

        throw new Error(`asked neither ids nor a count: ${JSON.stringify(params)}`);
      },
      objectIdField: async () => answers.objectIdField
    };
  }

  const refusal = { error: { code: 400, message: 'Unable to complete operation.', details: [] } };

  it('uses the count on a layer that publishes no objectIdField, which cannot answer for ids', async () => {
    // FCOR/MapInfo_20190529/MapServer/1, Family Friendly Restroom, on 14 December 2026: no objectIdField, ids refused
    // with 400 every time, returnCountOnly 116.
    const restrooms = layer({ ids: refusal, count: { count: 116 }, objectIdField: undefined });

    expect(await countFeatures(restrooms.ask, restrooms.objectIdField)).toEqual({ count: 116 });
    expect(restrooms.asked).toEqual(['ids', 'count']);
  });

  it('takes the ids over a count of 0 on a layer that publishes an objectIdField, as #4147 is for', async () => {
    const retiree = layer({
      ids: { objectIdFieldName: 'OBJECTID', objectIds: Array.from({ length: 44 }, (_, i) => i + 1) },
      count: { count: 0 },
      objectIdField: 'OBJECTID'
    });

    expect(await countFeatures(retiree.ask, retiree.objectIdField)).toEqual({ count: 44 });
    expect(retiree.asked).toEqual(['ids']);
  });

  it('reports an ids error on a layer that publishes an objectIdField, rather than counting past it', async () => {
    // The layer says it has ids and will not give them: that is a fault to report (#2510), or the random refusal a
    // caller asks again about (#2616). Either way a count must not paper over it.
    const broken = layer({ ids: refusal, count: { count: 12 }, objectIdField: 'OBJECTID' });

    expect(await countFeatures(broken.ask, broken.objectIdField)).toBe(refusal);
    expect(broken.asked).toEqual(['ids']);
  });

  it('reports the count query error too, when a layer with no objectIdField refuses both', async () => {
    const both = layer({
      ids: refusal,
      count: { error: { code: 500, message: 'Failed to execute query.' } },
      objectIdField: undefined
    });

    expect(await countFeatures(both.ask, both.objectIdField)).toEqual({
      error: { code: 500, message: 'Failed to execute query.' }
    });
  });
});
