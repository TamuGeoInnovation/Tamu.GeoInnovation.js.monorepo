import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { DirectoryComponent } from './directory.component';

/**
 * The directory is built from the buildings layer the main map draws (#4222). It used to read a committed
 * facilities inventory, 932 of whose 1,777 rows named a building the map does not have.
 */
describe('DirectoryComponent', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DirectoryComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    http = TestBed.inject(HttpTestingController);
  });

  const page = (features: Array<Record<string, unknown>>, exceededTransferLimit = false) => ({
    features: features.map((attributes) => ({ attributes })),
    exceededTransferLimit
  });

  /** The one query the layer is asked, for a layer that answers in a single page. */
  const query = () => http.expectOne((request) => request.url.includes('/FeatureServer/0/query'));

  const render = async (fixture: ReturnType<typeof TestBed.createComponent>) => {
    // The rows follow the search box, which waits 300 ms after typing.
    await new Promise((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  /** The cells of the first row the table draws, by column name. */
  const rowsOf = (fixture: ReturnType<typeof TestBed.createComponent>) => {
    const names = Array.from(fixture.nativeElement.querySelectorAll('.datatable-header-cell'), (c: HTMLElement) =>
      c.textContent.trim()
    );

    return Array.from(fixture.nativeElement.querySelectorAll('datatable-body-row'), (row: HTMLElement) => {
      const cells = Array.from(row.querySelectorAll('.datatable-body-cell'), (c: HTMLElement) => c.textContent.trim());

      return Object.fromEntries(names.map((name, i) => [name, cells[i]]));
    });
  };

  const draw = async (features: Array<Record<string, unknown>>) => {
    const fixture = TestBed.createComponent(DirectoryComponent);
    fixture.detectChanges();
    query().flush(page(features));
    await render(fixture);

    return rowsOf(fixture);
  };

  afterEach(() => http.verify());

  it('reads the buildings layer the map draws, not a committed file', () => {
    const fixture = TestBed.createComponent(DirectoryComponent);
    fixture.detectChanges();

    const asked = query();

    expect(asked.request.url).toContain('/FeatureServer/0/query');
    expect(asked.request.params.get('outFields')).toBe('number,bldgname,abbrev');
    expect(asked.request.params.get('returnGeometry')).toBe('false');
    asked.flush(page([]));
  });

  // The column read `BldgAbbrev`, which the directory's data did not have, so every abbreviation was blank (#2262).
  it("shows each building's name, number and abbreviation", async () => {
    const rows = await draw([{ number: '0518', bldgname: 'Zachry Engineering Education Complex', abbrev: 'ZACH' }]);

    expect(rows).toEqual([{ Name: 'Zachry Engineering Education Complex', Number: '0518', Abbreviation: 'ZACH' }]);
  });

  // Eleven of this layer's text fields are stored padded with trailing spaces (#2736).
  it('trims the padding the layer stores, so rows sort and read properly', async () => {
    const rows = await draw([{ number: '0468 ', bldgname: 'Evans Library              ', abbrev: 'EVAN  ' }]);

    expect(rows).toEqual([{ Name: 'Evans Library', Number: '0468', Abbreviation: 'EVAN' }]);
  });

  // 1,021 of the layer's 1,987 structures carry no name; a row showing a number alone helps nobody find anything.
  it('leaves out a structure the layer carries with no name', async () => {
    const rows = await draw([
      { number: '0462', bldgname: 'Academic Building', abbrev: 'ACAD' },
      { number: '1496', bldgname: null, abbrev: null }
    ]);

    expect(rows.map((row) => row['Number'])).toEqual(['0462']);
  });

  it('reads every page, because the layer holds more buildings than one query returns', async () => {
    const fixture = TestBed.createComponent(DirectoryComponent);
    fixture.detectChanges();

    query().flush(page([{ number: '0462', bldgname: 'Academic Building', abbrev: 'ACAD' }], true));

    // The next page is asked for in the promise the first one resolves, so it is not open until the microtasks
    // behind that promise have run.
    await new Promise((resolve) => setTimeout(resolve, 0));

    const second = query();

    expect(second.request.params.get('resultOffset')).toBe('1');
    second.flush(page([{ number: '0468', bldgname: 'Evans Library', abbrev: 'EVAN' }]));
    await render(fixture);

    // The rows themselves, not the drawn ones: ngx-datatable renders against a viewport, which jsdom gives no
    // height, so it draws the first row and no more however many there are.
    const rows = await firstValueFrom((fixture.componentInstance as DirectoryComponent)._rows$);

    expect(rows.map((row) => row.number)).toEqual(['0462', '0468']);
  });

  // A directory missing its rows looks exactly like a directory, and this server refuses some paging requests (#2127).
  it('says so when the layer cannot be read, rather than drawing an empty table', async () => {
    const fixture = TestBed.createComponent(DirectoryComponent);
    fixture.detectChanges();

    query().flush({ error: { code: 400, message: 'Failed to execute query.' } });
    await render(fixture);

    expect(fixture.nativeElement.querySelector('.directory-error')?.textContent).toContain('Failed to execute query.');
  });
});
