import { Component, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Cart, WishList } from '../../../../core/model';
import { WishListsService } from '../wishLists.service';
import { WishListStore } from '../wishLists.store';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { WishListsViewDialogComponent } from '../wishLists-view/wishLists-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { BaseService } from '../../../../sharedBase/baseService';
import { CartsService } from '../../carts/carts.service';
import { ProductsService } from '../../../../core/service';
import { LoginStore } from '../../../../components/auth-system/login.store';
import { extractApiErrorMessage } from '../../../../shared/apiError';
import { VariantStore } from '../../../../variant.store';
import { WishlistCardComponent } from '../../../../components/wishlist-card/wishlist-card.component';
import { WishlistEmptyComponent } from '../../../../components/wishlist-empty/wishlist-empty.component';


@Component({
  selector: 'app-wishLists-list',
  standalone: true,
  imports: [SharedModule, WishlistCardComponent, WishlistEmptyComponent],
  templateUrl: './wishLists-list.component.html',
  providers: [DialogService, ConfirmationService]
})

export class WishListsListComponent extends ListComponent<WishList> {
  typeName = 'wishList';
  readonly store = inject(WishListStore);
  readonly loginStore = inject(LoginStore);
  readonly wishlistDataStore = inject(WishListStore);
  // Which wishlist card / empty-wishlist design to show (variant-config.json)
  readonly variantStore = inject(VariantStore);
  wishListData: WishList[] | any = [];
  // wishListData: any;
  private readonly userInfo = this.loginStore.loginInfo.userInfo()?.userInfo?.[0];
  private readonly productsService = inject(ProductsService);
  constructor(
    public router: Router,
    public override elementRef: ElementRef,
    public wishListsService: WishListsService,
    private cartsService: CartsService,) {
    super(wishListsService, elementRef);
    this.setStore(this.store);

    effect(() => {
      // Copies: the store's rows are frozen, and the page marks a row while it is removed / added to the cart.
      // GetWatchList has no ORDER BY, so sort by wishlistId (the wishlist row's own auto-increment id,
      // not the product id in `id`) to show items in the order they were added.
      this.wishListData = (this.store.list.entities() || [])
        .map((row: any) => ({ ...row }))
        .sort((a: any, b: any) => (a.wishlistId ?? 0) - (b.wishlistId ?? 0));
      // GetWatchList (the wishlist row) doesn't carry stock - WishList.id here is the PRODUCT's id
      // (see removeItem/wishlistId below), so fetch each one's live stock from the Product API.
      this.loadStock(this.wishListData);
    });

    this.store.setListSearch({ AppUserId: this.userInfo?.id });
    this.store.clearList();
    this.store.loadList({});

    this.searchKey = this.router.url + '_wishLists_list';

    this.cols = [
      { field: 'id', header: 'Id' },
      { field: 'name', header: 'Name' },
      { field: 'productId', header: 'Product Id' },
      { field: 'appUserId', header: 'App User Id' },
      { field: 'slug', header: 'Slug' },
      { field: 'image', header: 'Image' },
      { field: 'regularPrice', header: 'Regular Price' },
      { field: 'salePrice', header: 'Sale Price' },
      { field: 'createDate', header: 'Create Date' },
      { field: 'updateDate', header: 'Update Date' },
      { field: 'deleteDate', header: 'Delete Date' },
      { field: 'createById', header: 'Create By Id' },
      { field: 'updateById', header: 'Update By Id' },
      { field: 'deleteById', header: 'Delete By Id' },
      { field: 'isDelete', header: 'Is Delete' },
    ];

    this.currentRoute = 'wishLists';
    this.variantStore.load();

  }

  // No backend change: reuses the generic Product/GetById endpoint per item instead of having
  // GetWatchList join the stock columns itself.
  private loadStock(items: any[]) {
    const withIds = items.filter((i) => i?.id != null);
    if (!withIds.length) return;

    forkJoin(
      withIds.map((item) =>
        this.productsService.get(String(item.id)).pipe(
          map((res: any) => res?.data ?? res),
          catchError(() => of(null)),
        )
      )
    ).subscribe((products) => {
      withIds.forEach((item, i) => {
        const product = products[i];
        if (!product) return;
        item.trackStock = product.trackStock;
        item.stockQty = product.stockQty;
        item.lowStockThreshold = product.lowStockThreshold;
      });
    });
  }

  getComponentForDialog(type: string) {
    // return type === 'pop_view' ? WishListsViewDialogComponent : WishListsEditDialogComponent;
    return WishListsViewDialogComponent;
  }
  goto(url: any) {
    this.helperService.routeNavigate(url);
  }
  getDialogHeaderText(item: WishList, type: string) {
    let headerText = '';
    switch (type) {
      case 'pop_edit':
        headerText = 'Edit WishList';
        break;
      case 'pop_add':
        headerText = 'Add new WishList';
        break;
      case 'pop_view':
        headerText = 'View WishList';
        break;
    }
    return headerText;
  }

  addToCart(item: any) {
    if (item.__addingToCart) return;
    item.__addingToCart = true;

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
      appUserId: this.userInfo?.id,
      image: item.image,
      minQty,
    };
    this.cartsService.cartQuantityUpdate(cartData, 'add').subscribe({
      next: () => {
        item.__addingToCart = false;
        BaseService.helperService.dataChange.next("cart-change");
        this.messageService.add({
          severity: 'success', summary: this.translate.instant('wishlist.addedToCart'),
          detail: this.translate.instant('wishlist.addedToCartDetail', { name: item.name }),
        });
      },
      error: (error: any) => {
        item.__addingToCart = false;
        this.messageService.add({
          severity: 'error', summary: this.translate.instant('wishlist.failed'),
          detail: extractApiErrorMessage(error, this.translate.instant('wishlist.failedToAddToCart')),
        });
      }
    });
  }

  removeItem(item: any) {
    if (item.__removing) return;
    item.__removing = true;

    const deleteObj = {
      wishlistId: item.wishlistId,
    };
    this.wishListsService.deleteWatchlist(deleteObj, this.userInfo?.id || 0).subscribe({
      next: () => {
        this.wishListData = this.wishListData.filter((w: any) => w.id !== item.id);
        this.wishlistDataStore.reloadList({ AppUserId: this.userInfo?.id, _t: Date.now() } as any);
        this.messageService.add({
          severity: 'success', summary: this.translate.instant('wishlist.success'),
          detail: this.translate.instant('wishlist.removedFromWishlist'),
        });
      },
      error: (error: any) => {
        item.__removing = false;
        this.messageService.add({
          severity: 'error', summary: this.translate.instant('wishlist.error'),
          detail: extractApiErrorMessage(error, this.translate.instant('wishlist.failedToRemove')),
        });
      }
    });
  }
}
