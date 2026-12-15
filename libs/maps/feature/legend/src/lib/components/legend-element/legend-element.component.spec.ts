import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnvironmentService } from '@tamu-gisc/common/ngx/environment';
import { EsriModuleProviderService } from '@tamu-gisc/maps/esri';

import { LegendElementComponent } from './legend-element.component';
import { getDefaultGisHosts } from '@tamu-gisc/aggiemap/ngx/common';

const tsgisHost = getDefaultGisHosts().tsgisHost;

describe('LegendElementComponent', () => {
  let component: LegendElementComponent;
  let fixture: ComponentFixture<LegendElementComponent>;

  beforeEach(async () => {
    const spy = {
      require: vi.fn()
    };

    // Ensure tsgisHost is available in tests that reference TS URLs

    await TestBed.configureTestingModule({
      imports: [LegendElementComponent],
      providers: [
        { provide: EsriModuleProviderService, useValue: spy },
        // LegendElementComponent pulls in LayerSourcesService, which injects
        // EnvironmentService. Mocked directly rather than importing EnvironmentModule,
        // matching the pattern already used in layer-sources.service.spec.ts.
        { provide: EnvironmentService, useValue: { value: vi.fn().mockReturnValue([]) } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LegendElementComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('element', { type: 'symbol-table', infos: [] } as unknown as __esri.LegendElement);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggles expanded state when legend element is grouped', () => {
    fixture.componentRef.setInput('element', {
      infos: [
        { label: 'A', value: 'A' },
        { label: 'B', value: 'B' }
      ]
    } as unknown as __esri.LegendElement);

    expect(component.showGroupHeader).toBe(true);
    expect(component.expanded).toBe(true);

    component.toggleExpanded();
    expect(component.expanded).toBe(false);
  });

  it('uses the group title label for non-bike single-entry legend elements', async () => {
    fixture.componentRef.setInput('groupTitle', 'Baseball Symbols');
    fixture.componentRef.setInput('layer', {
      id: 'baseball-event-symbols',
      url: `https://${tsgisHost}/arcgis/rest/services/TS/BaseballParking/MapServer/0`
    } as unknown as __esri.Layer);
    fixture.componentRef.setInput('element', {
      infos: [{ label: 'Reserved', src: 'baseball-icon', value: 'reserved' }]
    } as unknown as __esri.LegendElement);

    // Setting the element is enough: the component reads it whenever it is replaced (#1721).
    fixture.detectChanges();

    expect(component.showGroupHeader).toBe(false);
    expect(component.useGroupTitleLabel).toBe(true);
    expect(component.displayGroupTitle).toBe('Baseball Symbols');
  });

  it('lists the classes of a unique value group, as ArcGIS Pro publishes them', async () => {
    // A unique value renderer published from ArcGIS Pro carries `uniqueValueGroups`, headed by the
    // field name. The legend view model nests its classes one level down, under that heading.
    fixture.componentRef.setInput('groupTitle', 'West Campus Tailgating');
    fixture.componentRef.setInput('element', {
      type: 'symbol-table',
      infos: [
        {
          type: 'symbol-table',
          title: 'type',
          infos: [
            { label: 'Lot E Tailgating', src: 'lot-e', value: 'Lot E Tailgating' },
            { label: 'Open Access', src: 'open-access', value: 'Open Access' }
          ]
        }
      ]
    } as unknown as __esri.LegendElement);

    // Setting the element is enough: the component reads it whenever it is replaced (#1721).
    fixture.detectChanges();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const text: string = fixture.nativeElement.textContent;

    expect(text).not.toContain('Unsupported legend element type');
    expect(text).toContain('Lot E Tailgating');
    expect(text).toContain('Open Access');
    // The layer's title belongs to the collection header above; it is not a class of its own.
    expect(text).not.toContain('West Campus Tailgating');
  });

  it('redraws its symbol when the layer is given a new legend element (#1721)', async () => {
    // A hosted layer loads with the symbol its service publishes and is then given the one its portal
    // item publishes (#1497), and ArcGIS replaces the layer's legend element when that happens. The two
    // elements carry the same label and value, so the list keeps this component and hands it the new
    // element. It used to read its element once, on creation, and went on showing the first symbol:
    // the Football micromobility legend showed Entry Routes as a 15-point bar, the service's flattened
    // symbol, beside a map drawing a thin line with an arrowhead.
    const entry = (src: string) =>
      ({ type: 'symbol-table', infos: [{ label: 'Entry Routes', src }] }) as unknown as __esri.LegendElement;

    fixture.componentRef.setInput('element', entry('service-symbol.png'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const shown = () => (fixture.nativeElement as HTMLElement).querySelector('img')?.getAttribute('src');

    expect(shown()).toBe('service-symbol.png');

    fixture.componentRef.setInput('element', entry('portal-symbol.png'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(shown()).toBe('portal-symbol.png');
  });

  it('marks a symbol as a swatch that keeps its size, and a nested group as free to shrink (#1804)', async () => {
    // The stylesheet stops a .swatch from shrinking, so a long label wraps instead of squeezing its
    // symbol to a sliver. A row of nested elements must still shrink, or its labels could not wrap.
    fixture.componentRef.setInput('element', {
      type: 'symbol-table',
      infos: [
        { label: '$5 Event Parking, Any Valid Texas A&M Permit, Baseball Season Permit', src: 'lot.png' },
        { type: 'symbol-table', title: 'type', infos: [{ label: 'Open Access', src: 'open.png' }] }
      ]
    } as unknown as __esri.LegendElement);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // The first group in document order is this element's own; the nested group's rows sit inside it.
    const group = (fixture.nativeElement as HTMLElement).querySelector('.element-group') as HTMLElement;
    const rows = Array.from(group.children).filter((child) => child.classList.contains('legend-info'));
    const wrapper = (row: Element) => row.firstElementChild as HTMLElement;

    expect(rows).toHaveLength(2);
    expect(wrapper(rows[0]).classList).toContain('swatch');
    expect(wrapper(rows[1]).classList).not.toContain('swatch');
  });
  /**
   * A legend row is kept only if the layer has features for it, which is asked with a where clause
   * built from the row's value (#1987, #1988). Freshman Selectable Parking's rows are `1,1` and `0,1`,
   * two integer fields; quoted as strings, the server rejected the query and every row was dropped, so
   * the legend showed its layers' names with no symbols.
   */
  describe('which rows a unique-value legend keeps', () => {
    /**
     * A layer like the server: it rejects a numeric field compared with a quoted value, and, like
     * Transportation's joined services on production, answers a count with a wrong 0 while its ids are
     * right (#4147, #4154).
     */
    function layerWith(fields: Array<{ name: string; type: string }>) {
      const asked: string[] = [];
      const numeric = fields.filter((f) => /integer|double|single|long|oid/.test(f.type)).map((f) => f.name);
      const ask = (where: string) => {
        asked.push(where);

        if (numeric.some((name) => where.includes(`${name} = '`))) {
          throw new Error('Unable to complete operation.');
        }
      };

      return {
        asked,
        layer: {
          definitionExpression: 'Active = 1',
          fields,
          queryFeatureCount: async ({ where }: { where: string }) => {
            ask(where);

            return 0;
          },
          queryObjectIds: async ({ where }: { where: string }) => {
            ask(where);

            return [4, 8, 15];
          }
        } as unknown as __esri.FeatureLayer
      };
    }

    function rowFor(layer: __esri.FeatureLayer, renderer: Partial<__esri.UniqueValueRenderer>, value: unknown) {
      const filter = (
        component as unknown as {
          _filterLegendInfosWithQuery(l: __esri.FeatureLayer, r: unknown, i: unknown): import('rxjs').Observable<unknown>;
        }
      )._filterLegendInfosWithQuery(layer, renderer, { label: 'Row', value });

      return import('rxjs').then(({ firstValueFrom }) => firstValueFrom(filter));
    }

    it('compares integer fields as numbers, so a two-field row like those of Freshman Parking is kept', async () => {
      const { layer, asked } = layerWith([
        { name: 'Resident', type: 'small-integer' },
        { name: 'Selectable', type: 'integer' }
      ]);

      const row = await rowFor(layer, { field: 'Resident', field2: 'Selectable', fieldDelimiter: ',' }, '1,1');

      expect(asked).toEqual(['(Active = 1) AND (Resident = 1 AND Selectable = 1)']);
      expect(row).toEqual({ label: 'Row', value: '1,1' });
    });

    it('keeps quoting a string field, even when its value looks like a number', async () => {
      const { layer, asked } = layerWith([{ name: 'FacCode', type: 'string' }]);

      await rowFor(layer, { field: 'FacCode' }, '09400');

      expect(asked).toEqual(["(Active = 1) AND (FacCode = '09400')"]);
    });

    it('asks about every value of a class with several, not only its first (#1992)', async () => {
      // Softball's Accessible Parking Spaces: one class for `Disabled,Soccer` and `Disabled,Softball`,
      // which ArcGIS lists as one row whose value is both, joined with ', '. Asked about the first alone,
      // the softball spaces counted 0 and the row was dropped, so the legend entry was empty.
      const { layer, asked } = layerWith([
        { name: 'type', type: 'string' },
        { name: 'event', type: 'string' }
      ]);
      const renderer = {
        field: 'type',
        field2: 'event',
        fieldDelimiter: ',',
        uniqueValueGroups: [
          {
            classes: [
              {
                label: 'Accessible Parking',
                values: [
                  { value: 'Disabled', value2: 'Soccer' },
                  { value: 'Disabled', value2: 'Softball' }
                ]
              }
            ]
          }
        ]
      } as unknown as Partial<__esri.UniqueValueRenderer>;

      await rowFor(layer, renderer, 'Disabled,Soccer, Disabled,Softball');

      expect(asked).toEqual([
        "(Active = 1) AND ((type = 'Disabled' AND event = 'Soccer') OR (type = 'Disabled' AND event = 'Softball'))"
      ]);
    });

    it('keeps a row whose query fails, rather than leaving the legend without it', async () => {
      const { layer } = layerWith([{ name: 'Kind', type: 'string' }]);

      (layer as unknown as { queryObjectIds: () => Promise<number[]> }).queryObjectIds = async () => {
        throw new Error('Unable to complete operation.');
      };

      expect(await rowFor(layer, { field: 'Kind' }, 'Garage')).toEqual({ label: 'Row', value: 'Garage' });
    });

    it('keeps a row the server counts as 0 while its ids say otherwise (#4154)', async () => {
      // Production's joined Transportation services answer returnCountOnly with a wrong 0 about one time in
      // seven, while the ids for the same rows come back every time (#4147). Counted, the row vanished at random.
      const { layer, asked } = layerWith([{ name: 'LotType', type: 'string' }]);

      expect(await rowFor(layer, { field: 'LotType' }, 'Garage')).toEqual({ label: 'Row', value: 'Garage' });
      expect(asked).toEqual(["(Active = 1) AND (LotType = 'Garage')"]);
    });

    it('drops a row that really has no features', async () => {
      const { layer } = layerWith([{ name: 'LotType', type: 'string' }]);

      (layer as unknown as { queryObjectIds: () => Promise<number[] | null> }).queryObjectIds = async () => null;

      expect(await rowFor(layer, { field: 'LotType' }, 'Garage')).toBeNull();
    });
  });
});
