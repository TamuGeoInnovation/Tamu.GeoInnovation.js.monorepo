import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { DrawerComponent } from '@tamu-gisc/ui-kits/ngx/layout';
import { RouterLinkActive, RouterLink, RouterOutlet } from '@angular/router';

import { EnvironmentService } from '@tamu-gisc/common/ngx/environment';
import { AuthService } from '@tamu-gisc/geoservices/data-access';

@Component({
  selector: 'tamu-gisc-internal',
  templateUrl: './geoservices-internal.component.html',
  styleUrls: ['./geoservices-internal.component.scss'],
  imports: [DrawerComponent, RouterLinkActive, RouterLink, RouterOutlet, AsyncPipe]
})
export class InternalComponent {
  private readonly auth = inject(AuthService);
  private readonly env = inject(EnvironmentService);

  /**
   * Whether this visitor has a session, which decides whether these pages have anything to show.
   *
   * The template renders nothing until this has emitted, and that matters rather than being tidiness: this is an
   * HTTP call to the legacy API, so on first paint the answer is not known yet, and defaulting either way would
   * show a signed-in visitor a sign-in notice for a moment on every load (#3919).
   */
  public readonly state = this.auth.state;

  /**
   * Where to send someone to sign in: the legacy site, because there is nowhere else.
   *
   * This application has no sign-in page - nothing calls `AuthService.login` - and a session is established on the
   * legacy site and carried here by its cookie. The footer's shortcuts, the revival banner and the revival modal
   * all link it the same way.
   */
  public readonly legacyHost: string = this.env.value('legacy_host');
}
