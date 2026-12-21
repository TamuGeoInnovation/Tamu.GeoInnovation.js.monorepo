import {
  FEATURE_PAGE_SIZE,
  featurePageAttributes,
  featurePageExceeded,
  featurePageParams,
  fetchAllAttributes,
  trimAttribute
} from './feature-page';

/**
 * Reading every feature of a layer, a page at a time (#4222).
 *
 * The directory reads 1,987 campus structures from a layer whose `maxRecordCount` is well below that, so a
 * single query draws short. #2127 records this server refusing some paging requests outright, so the thing
 * these tests are really about is that a refusal cannot look like a short layer.
 */
describe('feature-page', () => {
  describe('featurePageParams', () => {
    it('asks for one page at an offset, without geometry', () => {
      expect(featurePageParams('number,bldgname', 1000, 1000)).toEqual({
        where: '1=1',
        outFields: 'number,bldgname',
        returnGeometry: 'false',
        resultOffset: '1000',
        resultRecordCount: '1000',
        f: 'json'
      });
    });

    it('takes a where clause and a page size', () => {
      const params = featurePageParams('number', 0, 50, 'isbldg = 1');

      expect(params.where).toBe('isbldg = 1');
      expect(params.resultRecordCount).toBe('50');
    });
  });

  describe('featurePageAttributes', () => {
    it('reads the attributes of each feature', () => {
      expect(featurePageAttributes({ features: [{ attributes: { number: '0468' } }] })).toEqual([{ number: '0468' }]);
    });

    it('is empty for a layer with no matching features', () => {
      expect(featurePageAttributes({ features: [] })).toEqual([]);
    });

    // The whole point: a refusal must not read as an empty layer.
    it('throws on an error answer, naming what the service said', () => {
      expect(() => featurePageAttributes({ error: { code: 400, message: 'Failed to execute query.' } })).toThrow(
        /400 Failed to execute query\./
      );
    });

    it('throws when the answer is not a feature set at all', () => {
      expect(() => featurePageAttributes({})).toThrow();
      expect(() => featurePageAttributes(null)).toThrow();
      expect(() => featurePageAttributes('<html>a proxy error page</html>')).toThrow();
    });
  });

  describe('featurePageExceeded', () => {
    it('is true only when the service says it held features back', () => {
      expect(featurePageExceeded({ exceededTransferLimit: true })).toBe(true);
      expect(featurePageExceeded({ exceededTransferLimit: false })).toBe(false);
      expect(featurePageExceeded({})).toBe(false);
      expect(featurePageExceeded(null)).toBe(false);
    });
  });

  describe('fetchAllAttributes', () => {
    const page = (count: number, from: number, exceeded: boolean) => ({
      features: Array.from({ length: count }, (_, i) => ({ attributes: { number: String(from + i) } })),
      exceededTransferLimit: exceeded
    });

    it('keeps asking while the service says there is more, and offsets by what it has', async () => {
      const asked: Array<Record<string, string>> = [];
      const answers = [page(2, 0, true), page(2, 2, true), page(1, 4, false)];
      const ask = (params: Record<string, string>) => {
        asked.push(params);
        return Promise.resolve(answers[asked.length - 1]);
      };

      const all = await fetchAllAttributes(ask, 'number', '1=1', 2);

      expect(all.length).toBe(5);
      expect(asked.map((p) => p.resultOffset)).toEqual(['0', '2', '4']);
    });

    it('stops when the service stops holding features back', async () => {
      let calls = 0;
      const ask = () => {
        calls++;
        return Promise.resolve(page(3, 0, false));
      };

      expect((await fetchAllAttributes(ask, 'number')).length).toBe(3);
      expect(calls).toBe(1);
    });

    it('stops on an empty page even when the service still says there is more', async () => {
      let calls = 0;
      const ask = () => {
        calls++;
        return Promise.resolve({ features: [], exceededTransferLimit: true });
      };

      expect(await fetchAllAttributes(ask, 'number')).toEqual([]);
      expect(calls).toBe(1);
    });

    // A directory missing half its rows looks exactly like a directory, so a refused page ends the read.
    it('throws when a later page is refused, rather than answering with the pages it got', async () => {
      let calls = 0;
      const ask = () => {
        calls++;
        return Promise.resolve(
          calls === 1 ? page(2, 0, true) : { error: { code: 400, message: 'Failed to execute query.' } }
        );
      };

      await expect(fetchAllAttributes(ask, 'number', '1=1', 2)).rejects.toThrow(/Failed to execute query/);
    });

    it('asks for a default page size below the layers maxRecordCount', () => {
      expect(FEATURE_PAGE_SIZE).toBeLessThanOrEqual(1000);
    });
  });

  describe('trimAttribute', () => {
    // The campus structures layer stores its text padded with trailing spaces (#2736).
    it('removes the padding these layers store', () => {
      expect(trimAttribute('Evans Library                 ')).toBe('Evans Library');
    });

    it('answers an empty string for a value the layer does not carry', () => {
      expect(trimAttribute(null)).toBe('');
      expect(trimAttribute(undefined)).toBe('');
    });

    it('reads a number as its text, so a building number sorts and filters as one', () => {
      expect(trimAttribute(468)).toBe('468');
    });
  });
});
