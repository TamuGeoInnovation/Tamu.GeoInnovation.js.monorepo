import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of } from 'rxjs';

import { EnvironmentService } from '@tamu-gisc/common/ngx/environment';
import { AuthService } from '@tamu-gisc/geoservices/data-access';

import { InternalComponent } from './geoservices-internal.component';

const LEGACY_HOST = 'https://legacy.example.invalid';

/**
 * #3919. A signed-out visitor to `/internal` got the shell of the account page with nothing in it: the page rendered,
 * its requests went to the legacy API without a session, and the API answered with its not-logged-in shape. No error,
 * no explanation, no way forward.
 *
 * The guard that would have redirected was never active, and enabling it is not the fix: there is no sign-in page in
 * this application - a session is established on the legacy site and carried here by a cookie - and `AuthService.state`
 * falls back to `loggedIn: false` on any error, so a transient legacy-API failure would bounce a signed-in user off
 * pages they are entitled to. The visitor is told instead, which is also the only option that helps someone whose
 * session expires mid-session.
 */
describe('InternalComponent, what a signed-out visitor sees (#3919)', () => {
  function render(state: Observable<unknown>) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [InternalComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { state } },
        { provide: EnvironmentService, useValue: { value: () => LEGACY_HOST } }
      ]
    });

    const fixture = TestBed.createComponent(InternalComponent);
    fixture.detectChanges();

    return fixture;
  }

  const signedOut = () => of({ loggedIn: false, data: null, isManager: false });
  const signedIn = () => of({ loggedIn: true, data: {}, isManager: false });

  it('tells a signed-out visitor to sign in, and says where', () => {
    const text = render(signedOut()).nativeElement.textContent as string;

    expect(text).toMatch(/sign in/i);
  });

  it('gives a signed-out visitor a link to the legacy site, which is the only place to sign in', () => {
    const links = render(signedOut()).nativeElement.querySelectorAll('a');
    const hrefs = Array.from(links as NodeListOf<HTMLAnchorElement>).map((a) => a.getAttribute('href'));

    expect(hrefs).toContain(LEGACY_HOST);
  });

  it('does not show the internal menu to a signed-out visitor', () => {
    const text = render(signedOut()).nativeElement.textContent as string;

    // The menu would otherwise offer Account, Credits and Databases, every one of which is empty without a session.
    expect(text).not.toMatch(/Credits/);
  });

  it('shows the internal menu to a signed-in visitor, unchanged', () => {
    const text = render(signedIn()).nativeElement.textContent as string;

    expect(text).toMatch(/Account/);
    expect(text).toMatch(/Credits/);
    expect(text).toMatch(/Databases/);
    expect(text).not.toMatch(/sign in/i);
  });

  it('shows neither while the session is still unknown, so a signed-in visitor sees no sign-in notice flash', () => {
    // An observable that has not emitted: `AuthService.state` is an HTTP call, so this is the first paint.
    const text = render(new Observable<unknown>()).nativeElement.textContent as string;

    expect(text).not.toMatch(/sign in/i);
    expect(text).not.toMatch(/Credits/);
  });
});
