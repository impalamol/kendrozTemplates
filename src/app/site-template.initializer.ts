import { DOCUMENT, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { VariantConfigService } from './variant-config.service';
import { VariantStore } from './variant.store';

/**
 * Runs before the app starts (app.config.ts): loads the site's look - the web template of the store the site is
 * opened on (else public/config/variant-config.json) - into the VariantStore, and uses the store's favicon. Pages
 * that call variantStore.load() afterwards get this same result. Never fails the start-up: with nothing loaded,
 * every layout falls back to 1.
 */
export function loadSiteTemplate(): Promise<void> {
  const config = inject(VariantConfigService);
  const variantStore = inject(VariantStore);
  const document = inject(DOCUMENT);

  return firstValueFrom(config.getAll())
    .then(() => {
      variantStore.load();
      // Layout switcher preview tab (index.html sets html.previewBoot; main.ts then skips hydration): apply the
      // tab's picks now, so even the first render uses them.
      if (document.documentElement.classList.contains('previewBoot')) variantStore.restorePreviewVariants();
      const favicon = config.faviconUrl();
      if (favicon) {
        const link = document.querySelector<HTMLLinkElement>('link[rel~="icon"]') ?? document.head.appendChild(document.createElement('link'));
        link.rel = 'icon';
        link.removeAttribute('type'); // the built-in one says image/x-icon; the store's may be a PNG
        link.href = favicon;
      }
    })
    .catch(() => undefined);
}
