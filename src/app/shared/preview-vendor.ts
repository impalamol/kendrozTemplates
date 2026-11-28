import { DestroyRef, PLATFORM_ID, inject } from '@angular/core';
import { Location, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { VariantConfigService } from '../variant-config.service';
import { PREVIEW_PARAM } from './preview-param';

/**
 * Keeps the admin's "Preview" ?design=<base64 id> query param in the address bar on every page. Links inside the
 * site don't carry it, so without this it is gone after the first click and a refresh (or a copied link) shows the
 * domain's own template instead of the previewed design. Call from an injection context (the root component).
 */
export function keepPreviewVendorId(): void {
  const designParam = inject(VariantConfigService).previewVendorParam;
  if (!designParam || !isPlatformBrowser(inject(PLATFORM_ID))) return;

  const router = inject(Router);
  const location = inject(Location);
  router.events
    .pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(inject(DestroyRef)),
    )
    .subscribe((event) => {
      const tree = router.parseUrl(event.urlAfterRedirects);
      if (tree.queryParams[PREVIEW_PARAM] === designParam) return;
      tree.queryParams = { ...tree.queryParams, [PREVIEW_PARAM]: designParam };
      // Only rewrite the address bar (no new navigation), keeping the router's history state.
      location.replaceState(router.serializeUrl(tree), '', location.getState());
    });
}
