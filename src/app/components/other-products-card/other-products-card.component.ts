import { Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DecimalPipe, SlicePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';

/** A related/other product: its picture, name and price, in designs 1-6 (variant-config.json products.otherProductsCard). */
@Component({
  selector: 'app-other-products-card',
  imports: [RouterModule, ShowImgPipe, SlicePipe, DecimalPipe, TranslateModule],
  templateUrl: './other-products-card.component.html',
})
export class OtherProductsCardComponent {
  @Input() product: any;
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;

  /** The design shown: the variant when there is one for it (1-6), else design 1. */
  get layout(): number {
    const n = Number(this.variant);
    return Number.isInteger(n) && n >= 1 && n <= 6 ? n : 1;
  }

  /** Price the customer pays: the sale price, else the regular price. */
  get price(): number | null {
    const sale = Number(this.product?.salePrice);
    const regular = Number(this.product?.regularPrice);
    if (sale > 0) return sale;
    return regular > 0 ? regular : null;
  }

  /** Whole-number % off when the sale price is below the regular price, else 0. */
  get discountPercent(): number {
    const sale = Number(this.product?.salePrice);
    const regular = Number(this.product?.regularPrice);
    return sale > 0 && regular > sale ? Math.round(((regular - sale) / regular) * 100) : 0;
  }
}
