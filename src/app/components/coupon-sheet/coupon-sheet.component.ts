import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Coupon } from '../../core/model';

/** How a coupon applies to the current cart. */
export interface CouponOffer {
  headline: string;
  terms: string[];
  saves: number;
  shortBy: number;
  applied: boolean;
}

/** "Apply Coupon" dialog: centred on tablets / desktop, a bottom sheet on phones. */
@Component({
  selector: 'app-coupon-sheet',
  imports: [DecimalPipe, TranslateModule],
  providers: [DecimalPipe, DatePipe],
  templateUrl: './coupon-sheet.component.html',
})
export class CouponSheetComponent {
  @Input() coupons: Coupon[] = [];
  @Input() cartTotal = 0;
  @Input() loading = false;
  /** Works out each coupon's offer against the current cart. */
  @Input({ required: true }) offerOf!: (coupon: Coupon) => CouponOffer;

  @Output() closed = new EventEmitter<void>();
  @Output() use = new EventEmitter<Coupon>();

  private readonly translate = inject(TranslateService);
  private readonly decimalPipe = inject(DecimalPipe);
  private readonly datePipe = inject(DatePipe);

  addMoreText(shortBy: number): string {
    return this.translate.instant('cart.couponSheet.addMore', { amount: this.decimalPipe.transform(shortBy, '1.2-2') });
  }

  youSaveText(saves: number): string {
    return this.translate.instant('cart.couponSheet.youSave', { amount: this.decimalPipe.transform(saves, '1.2-2') });
  }

  validTillText(validTill: string | Date): string {
    return this.translate.instant('cart.couponSheet.validTill', { date: this.datePipe.transform(validTill, 'dd MMM yyyy') });
  }
}
