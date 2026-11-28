import { Component, Input, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Cart, Product } from '../../core/model';
import { ShowImgPipe } from "../../shared/pipes/show-img.pipe";
import { DecimalPipe, SlicePipe } from '@angular/common';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BaseService } from '../../sharedBase/baseService';
import { LoginStore } from '../auth-system/login.store';
import { CartsService } from '../../pages/custom/carts/carts.service';
import { WishlistButtonComponent } from '../wishlist-button/wishlist-button.component';
import { extractApiErrorMessage } from '../../shared/apiError';
import { StockInfo, stockOf } from '../../core/stock';

@Component({
  selector: 'app-products-card',
  imports: [RouterModule, ShowImgPipe, SlicePipe, DecimalPipe, WishlistButtonComponent, TranslateModule],
  templateUrl: './products-card.component.html',
})
export class ProductsCardComponent {
  @Input() item: Product | any;
  /**
   * Card look: 0 = this store's own card; 1-8 = the KENDROZ1 designs (light/dark pairs),
   * usually passed from variant-config.json (productCard).
   */
  @Input() variant: number = 0;

  /** The card design shown: the variant when there is a design for it (1-8), else this store's own card (0). */
  get layout(): number {
    const n = Number(this.variant);
    return Number.isInteger(n) && n >= 1 && n <= 8 ? n : 0;
  }

  readonly loginStore = inject(LoginStore);
  private readonly cartsService = inject(CartsService);
  private readonly messageService = inject(MessageService);
  private readonly translate = inject(TranslateService);

  loading = false;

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

  /** Out of stock / Only N left (nothing to show for untracked products). */
  get stock(): StockInfo {
    return stockOf(this.item);
  }

  /** Rating clamped to 0-5; 0 hides the stars. */
  get rating(): number {
    const value = Number(this.item?.rating);
    return value > 0 ? Math.min(value, 5) : 0;
  }

  /** Remix icon class per star, rounding the rating to the nearest half. */
  get stars(): string[] {
    const halves = Math.round(this.rating * 2);
    return [1, 2, 3, 4, 5].map((n) =>
      halves >= n * 2 ? 'ri-star-fill' : halves === n * 2 - 1 ? 'ri-star-half-fill' : 'ri-star-line');
  }

  /** i18n key for the add-to-cart buttons' text. */
  get cartLabel(): string {
    return this.loading ? 'products.adding' : this.stock.soldOut ? 'products.outOfStock' : 'products.addToCart';
  }

  goto(url: string): void {
    BaseService.helperService.routeNavigate(url);
  }

  addToCart(item: any): void {
    if (this.loading || this.stock.soldOut) return;
    // The product's minimum order quantity, as the product page adds it.
    const minQty = Number(item.minQty) > 0 ? Number(item.minQty) : 1;
    const cartData: Cart = {
      name: item.name,
      slug: item.slug,
      qty: minQty,
      regularPrice: item.regularPrice,
      salePrice: item.salePrice,
      couponDiscount: item.couponDiscount,
      igst: item.igst,
      sgst: item.sgst,
      cgst: item.cgst,
      totalGst: 0,
      productId: item.id,
      totalAmount: (Number(item.salePrice) || 0) * minQty,
      appUserId: this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id,
      image: item.image,
      minQty,
    };
    this.loading = true;
    this.cartsService.cartQuantityUpdate(cartData, 'add').subscribe({
      next: () => {
        this.loading = false;
        BaseService.helperService.dataChange.next('cart-change');
        this.messageService.add({
          severity: 'success',
          summary: this.translate.instant('products.addedToCart'),
          detail: this.translate.instant('products.addedToCartDetail', { name: item.name }),
        });
      },
      error: (error: any) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('products.failed'),
          detail: extractApiErrorMessage(error, this.translate.instant('products.failedToAddToCart')),
        });
      }
    });
  }
}
