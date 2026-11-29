import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

import { catchError, EMPTY, MonoTypeOperatorFunction } from 'rxjs';

/**
 * A page's lookup that answers 404 shows the site's own not-found page, the catch-all's "We couldn't find that page.",
 * with the address left as it was; anything else fails as before. Put it on the lookup inside the page's `switchMap`,
 * so the page still answers its next address.
 *
 * A session's page did this alone (#3396); a sponsor's and a presenter's drew a blank body for a guid nothing has
 * (#3961), so it is shared.
 */
export function notFoundPage<T>(router: Router): MonoTypeOperatorFunction<T> {
  return catchError((err) => {
    if (err instanceof HttpErrorResponse && err.status === 404) {
      router.navigateByUrl('/not-found', { skipLocationChange: true });

      return EMPTY;
    }

    throw err;
  });
}
