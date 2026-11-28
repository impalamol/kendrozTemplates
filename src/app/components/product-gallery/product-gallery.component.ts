import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { isVideoUrl } from '../../shared/pipes/media-type';

/**
 * Product pictures and videos. Clicking the main picture asks to open it full screen (`open` with its index);
 * the thumbnails switch the main picture. The look (1-5) comes from variant-config.json (products.productGallery).
 */
@Component({
  selector: 'app-product-gallery',
  imports: [NgTemplateOutlet, TranslateModule],
  templateUrl: './product-gallery.component.html',
})
export class ProductGalleryComponent implements OnChanges {
  private readonly translate = inject(TranslateService);
  /** Resolved picture / video URLs, in display order. */
  @Input() media: string[] = [];
  /** Product name, for alt texts and the initial shown when there is no picture. */
  @Input() name = '';
  @Input() variant: number = 1;

  /** The layout shown: the variant when there is one for it (1-6), else layout 1. */
  get layout(): number {
    const n = Number(this.variant);
    return Number.isInteger(n) && n >= 1 && n <= 6 ? n : 1;
  }

  @Output() open = new EventEmitter<number>();

  readonly isVideo = isVideoUrl;
  activeIndex = 0;

  ngOnChanges(changes: SimpleChanges): void {
    // Another product (or variant) loaded: start from its first picture.
    if (changes['media']) this.activeIndex = 0;
  }

  get active(): string {
    return this.media[this.activeIndex] || '';
  }

  /**
   * Look 3: up to four small pictures after the first; the last one says how many more there are and, since the
   * rest have no thumbnail here, opens the full-screen viewer (which lists every picture) instead of just selecting.
   */
  get gridThumbs(): string[] {
    return this.media.slice(1, 5);
  }

  get extraCount(): number {
    return Math.max(this.media.length - 5, 0);
  }

  select(index: number): void {
    this.activeIndex = index;
  }

  showPictureLabel(index: number): string {
    return this.translate.instant('products.view.gallery.showPicture', { index: index + 1 });
  }

  viewPictureFullScreenLabel(index: number): string {
    return this.translate.instant('products.view.gallery.viewPictureFullScreen', { index: index + 2 });
  }

  goToImageLabel(index: number): string {
    return this.translate.instant('products.view.gallery.goToImage', { index: index + 1 });
  }

  openableLabel(src: string, index: number): string {
    const type = this.translate.instant(this.isVideo(src) ? 'products.view.mediaTypeVideo' : 'products.view.mediaTypeImage');
    return this.translate.instant('products.view.gallery.viewFullScreen', { type, index: index + 1, total: this.media.length });
  }

  pictureAlt(index: number): string {
    return this.translate.instant('products.view.imageAlt', { name: this.name, index: index + 1 });
  }

  prev(): void {
    this.activeIndex = (this.activeIndex - 1 + this.media.length) % this.media.length;
  }

  next(): void {
    this.activeIndex = (this.activeIndex + 1) % this.media.length;
  }
}
