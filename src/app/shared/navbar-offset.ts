import { afterNextRender, DestroyRef, DOCUMENT, ElementRef, inject } from '@angular/core';

/**
 * Keeps the CSS variable --navbar-offset equal to the fixed navbar's height, so a page can start
 * right below it (`margin-top: var(--navbar-offset)`). The height differs between desktop and phones
 * (and when the menu wraps), so it is measured in the browser and followed while it changes.
 *
 * Called once from the app root, so it must also cope with the navbar not existing yet (e.g. the
 * app booting on the `/` → `/home` redirect, or on `/login` where the navbar is hidden) - a
 * MutationObserver keeps watching until it appears, and keeps re-attaching if it is swapped out.
 * Call from a component constructor (needs an injection context).
 */
export function trackNavbarOffset(): void {
  const doc = inject(DOCUMENT);
  const destroyRef = inject(DestroyRef);
  // app-root's own host element: everywhere app-navbar can ever render, and nothing else - so the
  // observer below doesn't also fire for PrimeNG/CDK overlays (dialogs, dropdown panels, toasts),
  // which portal their content to document.body as siblings of app-root, not descendants of it.
  const rootEl = inject(ElementRef).nativeElement as HTMLElement;

  afterNextRender(() => {
    const view = doc.defaultView;
    if (!view || typeof view.ResizeObserver === 'undefined') return;

    let resizeObserver: ResizeObserver | undefined;
    let trackedNavbar: HTMLElement | null = null;

    // The impersonation bar (if shown) sits above the navbar, so the page starts below both.
    const update = (navbar: HTMLElement) => {
      const bar = parseFloat(doc.documentElement.style.getPropertyValue('--impersonation-offset')) || 0;
      doc.documentElement.style.setProperty('--navbar-offset', `${navbar.offsetHeight + bar}px`);
    };
    const onBarChange = () => {
      if (trackedNavbar) update(trackedNavbar);
    };
    view.addEventListener('impersonation-offset', onBarChange);

    const sync = () => {
      const navbar = doc.querySelector<HTMLElement>('app-navbar header');
      if (navbar === trackedNavbar) return;

      resizeObserver?.disconnect();
      trackedNavbar = navbar;
      if (!navbar) return;

      resizeObserver = new view.ResizeObserver(() => update(navbar));
      resizeObserver.observe(navbar);
      update(navbar);
    };

    sync();
    const mutationObserver = new view.MutationObserver(sync);
    mutationObserver.observe(rootEl, { childList: true, subtree: true });

    destroyRef.onDestroy(() => {
      resizeObserver?.disconnect();
      mutationObserver.disconnect();
      view.removeEventListener('impersonation-offset', onBarChange);
    });
  });
}
