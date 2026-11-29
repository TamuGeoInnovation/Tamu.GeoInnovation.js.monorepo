import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { SponsorService } from '@tamu-gisc/gisday/platform/ngx/data-access';

import { SponsorsDetailComponent } from './sponsors-detail.component';

/**
 * #3961. A sponsor's page for a guid nothing has drew a blank body, before and after the API answered 404 for it
 * (#3952). It now shows the site's own not-found page, with the address left as it was, as a session's page does.
 */
describe('SponsorsDetailComponent, a sponsor nothing has (#3961)', () => {
  function open(answer: () => ReturnType<typeof throwError>) {
    TestBed.configureTestingModule({
      imports: [SponsorsDetailComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { params: of({ guid: 'no-such-sponsor' }) } },
        { provide: SponsorService, useValue: { getEntity: answer } }
      ]
    });

    const navigateByUrl = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const f = TestBed.createComponent(SponsorsDetailComponent);
    f.detectChanges();

    return { f, navigateByUrl };
  }

  it("shows the site's not-found page, keeping the address, when the sponsor is not found", () => {
    const { f, navigateByUrl } = open(() =>
      throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Not Found' }))
    );

    expect(navigateByUrl).toHaveBeenCalledWith('/not-found', { skipLocationChange: true });
    f.destroy();
  });

  it('stays on the page for any other failure, as before', () => {
    const { f, navigateByUrl } = open(() =>
      throwError(() => new HttpErrorResponse({ status: 500, statusText: 'Server Error' }))
    );

    expect(navigateByUrl).not.toHaveBeenCalled();
    f.destroy();
  });
});
