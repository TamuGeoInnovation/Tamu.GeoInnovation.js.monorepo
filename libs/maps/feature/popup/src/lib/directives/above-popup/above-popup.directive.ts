import { Directive, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';
import { Subscription } from 'rxjs';

import { PopupService } from '../../services/popup.service';

/** The custom property the feature popup reads for where it starts in its side panel (`libs/sass/components/_popup.scss`). */
export const POPUP_TOP_PROPERTY = '--tamu-gisc-popup-top';

/**
 * Keeps the element it is on usable while the feature popup is open in the same side panel (#3972).
 *
 * The popup fills its side panel, over the panel's routed view (see `RevealSidebarOnPopupDirective`). On the desktop
 * that put a chosen search result's details over the search box it came from, so its clear button could not be reached
 * and a new search began with closing the details. On this directive's element the popup starts below it instead, and
 * the element sits above the popup, so a search's results list opens over the details.
 *
 * Opt-in: a panel with nothing marked is unchanged, and the popup still covers the panel's view below the element, as
 * #1244 and #1806 expect. Where the element is, relative to the panel, is measured when the popup shows, and again when
 * the panel scrolls or the window is resized, because the panel's view scrolls under the popup.
 */
@Directive({
  selector: '[tamuGiscAbovePopup]',
  host: { '[style.position]': "'relative'", '[style.z-index]': '102' }
})
export class AbovePopupDirective implements OnInit, OnDestroy {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly popup = inject(PopupService);

  private _panel: HTMLElement | null = null;
  private _subscription: Subscription | undefined;
  private readonly _place = () => this.place();

  public ngOnInit(): void {
    this._panel = this.host.closest('tamu-gisc-sidebar');

    if (!this._panel) {
      return;
    }

    this._subscription = this.popup.show.subscribe((show) => show && this.place());
    this._panel.addEventListener('scroll', this._place, { capture: true, passive: true });
    window.addEventListener('resize', this._place, { passive: true });
  }

  /** Starts the popup at this element's bottom edge, measured inside the panel's border, or at the top once scrolled away. */
  public place(): void {
    if (!this._panel) {
      return;
    }

    const panelTop = this._panel.getBoundingClientRect().top + this._panel.clientTop;
    const below = Math.max(0, Math.round(this.host.getBoundingClientRect().bottom - panelTop));

    this._panel.style.setProperty(POPUP_TOP_PROPERTY, `${below}px`);
  }

  public ngOnDestroy(): void {
    this._subscription?.unsubscribe();
    this._panel?.removeEventListener('scroll', this._place, { capture: true });
    this._panel?.style.removeProperty(POPUP_TOP_PROPERTY);
    window.removeEventListener('resize', this._place);
  }
}
