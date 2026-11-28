import { Component, DOCUMENT, ElementRef, afterNextRender, effect, inject, signal, viewChild } from '@angular/core';
import { StorefrontImpersonation, StorefrontImpersonationService } from '../../shared/storefront-impersonation';

/** Event the navbar offset listens to, so pages start below the navbar and this bar together. */
export const IMPERSONATION_OFFSET_EVENT = 'impersonation-offset';

/**
 * Shown while the customer is logged in through the admin's "Login As User". It is fixed at the top of the page; the
 * navbar and the page content are moved down by its height (--impersonation-offset), so nothing covers it.
 */
@Component({
  selector: 'app-impersonation-banner',
  standalone: true,
  template: `
    @if (info(); as impersonation) {
      <div #bar class="impersonationBanner" role="status">
        <span><i class="ri-user-shared-line" aria-hidden="true"></i> Logged in as <b>{{ impersonation.targetName }}</b> (Customer side, vendor: {{ impersonation.vendorName }})</span>
        <button type="button" class="impersonationBannerExit" [disabled]="busy()" (click)="exit()">Exit Impersonation</button>
      </div>
    }
  `,
})
export class ImpersonationBannerComponent {
  private readonly api = inject(StorefrontImpersonationService);
  private readonly doc = inject(DOCUMENT);
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');
  readonly info = signal<StorefrontImpersonation | null>(null);
  readonly busy = signal(false);

  constructor() {
    // Browser only: the stored login is not available while the page is rendered on the server.
    afterNextRender(() => this.info.set(this.api.current()));

    // Keeps --impersonation-offset equal to the bar's height while it is shown (0 when it is not).
    effect((onCleanup) => {
      const el = this.bar()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const publish = () => this.setOffset(el.offsetHeight);
      const observer = new ResizeObserver(publish);
      observer.observe(el);
      publish();
      onCleanup(() => {
        observer.disconnect();
        this.setOffset(0);
      });
    });
  }

  private setOffset(px: number) {
    this.doc.documentElement.style.setProperty('--impersonation-offset', `${px}px`);
    this.doc.defaultView?.dispatchEvent(new Event(IMPERSONATION_OFFSET_EVENT));
  }

  exit() {
    this.busy.set(true);
    this.api.exit().subscribe(() => window.location.assign('/login'));
  }
}
