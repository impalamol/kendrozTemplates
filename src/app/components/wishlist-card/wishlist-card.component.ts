import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DecimalPipe, SlicePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';
import { StockInfo, stockOf } from '../../core/stock';

/**
 * One wishlist item, in KENDROZ1's wishlist card designs 1-6 (variant-config.json wishlist.wishlistCard).
 * The page does the work: the card asks it to remove the item or add it to the cart, and shows the
 * item's `__removing` / `__addingToCart` flags while that runs.
 */
@Component({
  selector: 'app-wishlist-card',
  imports: [RouterLink, DecimalPipe, SlicePipe, ShowImgPipe, TranslateModule],
  templateUrl: './wishlist-card.component.html',
})
export class WishlistCardComponent {
  @Input() item: any;
  @Input() variant: number = 1;

  private readonly translate = inject(TranslateService);

  @Output() remove = new EventEmitter<void>();
  @Output() addToCart = new EventEmitter<void>();

  /** The design shown: the variant when there is one for it (1-6), else design 1. */
  get layout(): number {
    const n = Number(this.variant);
    return Number.isInteger(n) && n >= 1 && n <= 6 ? n : 1;
  }

  /** Price the customer pays: the sale price, else the regular price. */
  get price(): number | null {
    const sale = Number(this.item?.salePrice);
    const regular = Number(this.item?.regularPrice);
    if (sale > 0) return sale;
    return regular > 0 ? regular : null;
  }

  /** Whole-number % off when the sale price is below the regular price, else 0. */
  get discountPercent(): number {
    const sale = Number(this.item?.salePrice);
    const regular = Number(this.item?.regularPrice);
    return sale > 0 && regular > sale ? Math.round(((regular - sale) / regular) * 100) : 0;
  }

  get busy(): boolean {
    return !!(this.item?.__removing || this.item?.__addingToCart);
  }

  /** Out of stock / Only N left - same source as the product listing card. */
  get stock(): StockInfo {
    return stockOf(this.item);
  }

  get cartLabel(): string {
    return this.item?.__addingToCart ? 'wishlist.adding' : this.stock.soldOut ? 'products.outOfStock' : 'wishlist.addToCart';
  }

  get productLink(): any[] {
    return ['/product', this.item?.slug || this.item?.productId || ''];
  }

  removeAriaLabel(name: string): string {
    return this.translate.instant('wishlist.removeAriaLabel', { name });
  }
}
