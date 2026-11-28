import { Component, EventEmitter, inject, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { HelperService } from '../../shared/helperService';
import { SharedModule } from '../../shared/shared.module';
import { Cart } from '../../core/model';
import { LoginStore } from '../auth-system/login.store';
import { CartsService } from '../../pages/custom/carts/carts.service';
import { MessageService } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';
import { BaseService } from '../../sharedBase/baseService';
import { extractApiErrorMessage } from '../../shared/apiError';
import { StockInfo, stockOf } from '../../core/stock';

@Component({
  selector: 'app-addcart',
  // Hidden in the admin's design preview, which is view only (styles.scss: body.previewMode).
  host: { 'data-preview-action': '' },
  standalone: true,
  imports: [SharedModule],
  templateUrl: './addcart.component.html',
})
export class AddCartComponent implements OnInit, OnChanges {
  @Input() productData?: any;
  @Input() cartButton: boolean = false;
  @Input() productItemData: any;
  @Output() updatedCartData: EventEmitter<any> = new EventEmitter<any>();

  listData: any[] = [];
  cartObj: any = null;
  productAddedDialog: boolean = false;
  loading: boolean = false;

  readonly loginStore = inject(LoginStore);
  readonly helperService = inject(HelperService);
  readonly cartsService = inject(CartsService);
  readonly messageService = inject(MessageService);
  private readonly translate = inject(TranslateService);

  ngOnInit(): void {
    if (this.productData) {
      this.productData.qty = this.productData.qty > 0 ? this.productData.qty : this.productData.minQty || 1;
      this.productData.actualShippingAmount = this.productData.shippingAmount;
      this.productData.totalAmount = this.productData.qty * this.productData.salePrice;
      this.productData.couponDiscount = 0;
    }
    this.checkCartListDataAvailable();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productData']) {
      if (this.productData) {
        this.productData.qty = this.productData.qty > 0 ? this.productData.qty : this.productData.minQty || 1;
        this.productData.actualShippingAmount = this.productData.shippingAmount;
        this.productData.totalAmount = this.productData.qty * this.productData.salePrice;
        this.productData.couponDiscount = 0;
      }
      this.checkCartListDataAvailable();
    }
  }

  // Start from the cart's quantity when the cart list is already loaded. It used to re-check every 500ms until
  // it was, for as long as the component lived - but nothing sets cartListBind, so that poll never ended.
  checkCartListDataAvailable(): void {
    if (this.loginStore.loginInfo.isUserLoggedIn() && this.helperService.cartListBind) {
      this.bindCartList();
    }
  }

  bindCartList(): void {
    this.listData = this.helperService.cartListList;
    this.checkCartList();
  }

  checkCartList(): void {
    this.cartObj = this.listData.find(a => a.sku == this.productData?.sku);
    if (this.cartObj) {
      this.productData.qty = this.cartObj.qty;
    }
  }

  /** Out of stock / Only N left for this product (untracked products have no limit). */
  get stock(): StockInfo {
    return stockOf(this.productData);
  }

  /** The + button stops at what is in stock. */
  get atStockLimit(): boolean {
    const max = this.stock.available;
    const step = this.productData?.minQty || 1;
    return max !== null && (this.productData?.qty || step) + step > max;
  }

  addToCart(item: any, actionType: string): void {
    const minQty = item.minQty || 1;

    if (actionType === 'add') {
      if (this.atStockLimit) {
        this.messageService.add({
          severity: 'info',
          summary: this.translate.instant('products.stockLimit'),
          detail: this.translate.instant('products.stockLimitDetail', { qty: this.stock.available, name: item.name }),
        });
        return;
      }
      item.qty = (item.qty || minQty) + minQty;
      return;
    }
    if (this.stock.soldOut) return;
    if (actionType === 'remove') {
      item.qty = Math.max((item.qty || minQty) - minQty, minQty);
      return;
    }

    if (this.loading) return;
    this.loading = true;

    this.cartsService.cartQuantityUpdate(this.buildCartData(item), 'add').subscribe({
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

  buyNow(item: any): void {
    if (this.loading || this.stock.soldOut) return;
    this.loading = true;

    this.cartsService.cartQuantityUpdate(this.buildCartData(item), 'add').subscribe({
      next: () => {
        this.loading = false;
        BaseService.helperService.dataChange.next('cart-change');
        this.helperService.routeNavigate('carts');
      },
      error: (error: any) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: this.translate.instant('products.failed'),
          detail: extractApiErrorMessage(error, this.translate.instant('products.failedToProceed')),
        });
      }
    });
  }

  private buildCartData(item: any): Cart {
    const minQty = item.minQty || 1;
    return {
      name: item.name,
      slug: item.slug,
      qty: item.qty || minQty,
      regularPrice: item.regularPrice,
      salePrice: item.salePrice,
      couponDiscount: item.couponDiscount,
      igst: item.igst,
      sgst: item.sgst,
      cgst: item.cgst,
      totalGst: 0,
      productId: item.id,
      totalAmount: (item.qty || minQty) * (item.salePrice || 0),
      appUserId: this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id,
      image: item.image,
      minQty: minQty,
    };
  }
}

