import { Component, ElementRef, HostListener, Input, PLATFORM_ID, inject } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ShareData, ShareTarget, shareTargets } from './share-links';

/**
 * Share button for a product. On phones/tablets it opens the device's own share sheet (every
 * installed app: WhatsApp, Instagram, Messages...). Elsewhere, or if that is not available, it
 * opens a small menu of networks plus "Copy link".
 */
@Component({
  selector: 'app-share-product',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './share-product.component.html',
})
export class ShareProductComponent {
  @Input({ required: true }) data!: ShareData;

  private readonly translate = inject(TranslateService);

  menuOpen = false;
  copied = false;
  private copiedTimer: ReturnType<typeof setTimeout> | undefined;

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);
  private readonly messageService = inject(MessageService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  get targets(): ShareTarget[] {
    return this.data ? shareTargets(this.data) : [];
  }

  // Desktop browsers also have navigator.share (a bare OS dialog on Windows); there the explicit
  // menu is the better experience, so the native sheet is used only on touch devices.
  private get useNativeShare(): boolean {
    const win = this.document.defaultView;
    return !!win && typeof win.navigator?.share === 'function'
      && !!win.matchMedia?.('(pointer: coarse)').matches;
  }

  async share(): Promise<void> {
    if (!this.isBrowser || !this.data) return;
    if (this.menuOpen) {
      this.menuOpen = false;
      return;
    }
    if (this.useNativeShare) {
      try {
        await this.document.defaultView!.navigator.share({ title: this.data.title, text: this.data.text, url: this.data.url });
        return;
      } catch (error) {
        // Closing the share sheet is not an error; anything else falls back to the menu.
        if ((error as DOMException)?.name === 'AbortError') return;
      }
    }
    this.menuOpen = true;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  async copyLink(): Promise<void> {
    const ok = await this.copyToClipboard(this.data.url);
    if (ok) {
      this.copied = true;
      clearTimeout(this.copiedTimer);
      this.copiedTimer = setTimeout(() => (this.copied = false), 2000);
      this.messageService.add({
        severity: 'success',
        summary: this.translate.instant('products.view.share.linkCopied'),
        detail: this.translate.instant('products.view.share.linkCopiedDetail'),
      });
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: this.translate.instant('products.view.share.couldNotCopy'),
        detail: this.data.url,
      });
    }
    this.menuOpen = false;
  }

  // Clipboard API needs https (or localhost); older browsers / plain http use a hidden textarea.
  private async copyToClipboard(text: string): Promise<boolean> {
    const clipboard = this.document.defaultView?.navigator?.clipboard;
    if (clipboard?.writeText) {
      try {
        await clipboard.writeText(text);
        return true;
      } catch {
        /* fall through */
      }
    }
    const area = this.document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    this.document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = this.document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.menuOpen && !this.host.nativeElement.contains(event.target as Node)) this.menuOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.menuOpen = false;
  }
}
