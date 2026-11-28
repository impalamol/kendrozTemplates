import { DOCUMENT, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type ColorMode = 'light' | 'dark';

/** localStorage key; index.html reads the same key before the app boots, so the first paint has the right mode. */
export const COLOR_MODE_KEY = 'colorMode';

/**
 * Light / dark appearance. Applied as `data-mode` (our tokens, theme.scss) and `data-bs-theme` (Bootstrap 5.3)
 * on <html>. Defaults to the visitor's OS preference until they pick one.
 */
@Injectable({ providedIn: 'root' })
export class ColorModeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly mode = signal<ColorMode>(this.initialMode());

  constructor() {
    this.apply(this.mode());
  }

  toggle(): void {
    this.set(this.mode() === 'dark' ? 'light' : 'dark');
  }

  set(mode: ColorMode): void {
    this.mode.set(mode);
    this.apply(mode);
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(COLOR_MODE_KEY, mode);
    } catch {
      // Storage blocked: the choice lasts for this page view only.
    }
  }

  private initialMode(): ColorMode {
    if (!this.isBrowser) return 'light';
    try {
      const saved = localStorage.getItem(COLOR_MODE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Storage blocked: fall through to the OS preference.
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  private apply(mode: ColorMode): void {
    const root = this.document.documentElement;
    root.setAttribute('data-mode', mode);
    root.setAttribute('data-bs-theme', mode);
  }
}
