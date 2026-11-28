import { PlatformLocation } from '@angular/common';

/**
 * The app's base path from <base href> ('/' normally, '/kendrozTemplates/' on GitHub Pages), always ending in '/'.
 * Prefix fetched static files (i18n, fallback config) with it so they work under a sub-path, on the server too.
 */
export function baseHref(platformLocation: PlatformLocation): string {
  const href = platformLocation.getBaseHrefFromDOM?.() || '/';
  return href.endsWith('/') ? href : href + '/';
}
