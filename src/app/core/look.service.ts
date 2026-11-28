import { DOCUMENT, Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { VariantStore } from '../variant.store';
import { LOOK_NAMES } from '../variant-config.service';

export type LookName = (typeof LOOK_NAMES)[number];

/** sessionStorage key for the layout switcher's preview pick (this tab only). */
const PREVIEW_LOOK_KEY = 'previewLook';

/**
 * The site-wide look (modern, glossy, Gen Z, luxe): `<html data-look="…">`, styled in styles/base/_looks.scss.
 * It comes from the store's web template (common.look); the layout switcher can preview another one for this tab.
 */
@Injectable({ providedIn: 'root' })
export class LookService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly variantStore = inject(VariantStore);

  private readonly preview = signal<LookName | null>(this.readPreview());

  /** The look in use: the preview pick, else the store's look (1 = modern). */
  readonly look = computed<LookName>(
    () => this.preview() ?? LOOK_NAMES[(Number(this.variantStore.look()) || 1) - 1] ?? 'modern',
  );

  constructor() {
    effect(() => this.document.documentElement.setAttribute('data-look', this.look()));
  }

  /** Layout switcher: preview a look in this tab (null = back to the store's own look). */
  setPreview(look: LookName | null): void {
    this.preview.set(look);
    if (!this.isBrowser) return;
    try {
      look ? sessionStorage.setItem(PREVIEW_LOOK_KEY, look) : sessionStorage.removeItem(PREVIEW_LOOK_KEY);
    } catch {
      // Storage blocked: the preview lasts until reload.
    }
  }

  private readPreview(): LookName | null {
    if (!this.isBrowser) return null;
    // A ?look=glossy link previews that look (and remembers it for the tab).
    const fromUrl = new URLSearchParams(this.document.location?.search || '').get('look') as LookName | null;
    if (fromUrl && (LOOK_NAMES as readonly string[]).includes(fromUrl)) {
      try {
        sessionStorage.setItem(PREVIEW_LOOK_KEY, fromUrl);
      } catch {
        // Storage blocked: the URL still applies.
      }
      return fromUrl;
    }
    try {
      const saved = sessionStorage.getItem(PREVIEW_LOOK_KEY) as LookName | null;
      return saved && (LOOK_NAMES as readonly string[]).includes(saved) ? saved : null;
    } catch {
      return null;
    }
  }
}
