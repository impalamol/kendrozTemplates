import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

/** The empty wishlist, in KENDROZ1's designs 1-6 (variant-config.json wishlist.wishlistEmpty). */
@Component({
  selector: 'app-wishlist-empty',
  imports: [RouterLink, TranslateModule],
  templateUrl: './wishlist-empty.component.html',
})
export class WishlistEmptyComponent {
  @Input() variant: number = 1;
  @Input() title = 'wishlist.empty.title';
  @Input() message = 'wishlist.empty.message';
  @Input() buttonText = 'wishlist.empty.continueShopping';
  @Input() buttonLink: string | any[] = '/product';

  /** The design shown: the variant when there is one for it (1-6), else design 1. */
  get layout(): number {
    const n = Number(this.variant);
    return Number.isInteger(n) && n >= 1 && n <= 6 ? n : 1;
  }
}
