import { Component,DestroyRef, Input, effect, inject } from '@angular/core';
import { WishList } from '../../core/model';
import { MessageService } from 'primeng/api';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BaseService } from '../../sharedBase/baseService';
import { LoginStore } from '../auth-system/login.store';
import { WishListsService } from '../../pages/custom/wishLists/wishLists.service';
import { extractApiErrorMessage } from '../../shared/apiError';
import { WishListStore } from '../../pages/custom/wishLists/wishLists.store';
@Component({
  selector: 'app-wishlist-button',
  // Hidden in the admin's design preview, which is view only (styles.scss: body.previewMode).
  host: { 'data-preview-action': '' },
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './wishlist-button.component.html',
})
export class WishlistButtonComponent {
  @Input() item: any;

  listData: any[] = [];
  watchObj: WishList | null = null;
  loading = false;

  private readonly loginStore = inject(LoginStore);
  private readonly wishListStore = inject(WishListStore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  constructor(
    public wishListsService: WishListsService,
    private messageService: MessageService
  ) {
     effect(() => {
        const userId = this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id ?? 0;
      this.wishListStore.setListSearch({ AppUserId: userId });
       this.listData = this.wishListStore.list.entities();
      if (!this.loading) {
        this.checkWatchList();
      }
    });
  }


  checkWatchList(): void {
    this.watchObj = this.listData.find(a => a.productId == this.item?.id) ?? null;
  }

  addRemove(): void {
    if (this.loading) return;
    if (!this.watchObj) {
      this.addToWishlist();
    } else {
      this.removeFromWishlist();
    }
  }

  private reloadStore(): void {
   this.wishListStore.reloadList();
  }

  addToWishlist(): void {
    this.loading = true;
    const wishListItem: WishList = {
      name: this.item.name,
      slug: this.item.slug,
      image: this.item.image,
      regularPrice: this.item.regularPrice,
      salePrice: this.item.salePrice,
      productId: this.item.id,
      appUserId: this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id,
    };

    this.wishListsService.add(wishListItem).subscribe({
      next: (data: any) => {
        this.reloadStore();
        this.watchObj = data?.data ?? data;
        this.loading = false;
        this.messageService.add({ severity: 'success', detail: this.translate.instant('products.wishlist.added'), life: 3000 });
      },
      error: (error: any) => {
        this.loading = false;
        this.watchObj = null;
        this.messageService.add({ severity: 'error', detail: extractApiErrorMessage(error, this.translate.instant('products.wishlist.failedToAdd')), life: 3000 });
      }
    });
  }

  removeFromWishlist(): void {
    this.loading = true;
    const watchDelObj = { ...this.watchObj };
    this.watchObj = null;

    // A listed row carries the wishlist row's id as wishlistId (its "id" is the product's); a row that was
    // just added - before the list reloaded - is the new row itself, so its "id" is the row's.
    const rowToRemove = { ...watchDelObj, wishlistId: (watchDelObj as { wishlistId?: number }).wishlistId ?? watchDelObj.id };

    const appUserId = this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id ?? 0;
    this.wishListsService.deleteWatchlist(rowToRemove, appUserId).subscribe({
      next: () => {
        this.reloadStore();
        this.loading = false;
        this.messageService.add({ severity: 'success', detail: this.translate.instant('products.wishlist.removed'), life: 3000 });
      },
      error: (error: any) => {
        this.loading = false;
        this.watchObj = watchDelObj as WishList;
        this.messageService.add({ severity: 'error', detail: extractApiErrorMessage(error, this.translate.instant('products.wishlist.failedToRemove')), life: 3000 });
      }
    });
  }
}
