import { Component, Input } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './order-summary.component.html',
})
export class OrderSummaryComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() subtotal = 0;
  @Input() shipping = 0;
  /** False until a delivery address (selected, added, or typed into the pincode box) has actually been checked -
   *  shipping depends on where it's going, so showing an amount (or "Free") before that would be a guess. */
  @Input() shippingKnown = true;
  @Input() gstTotal = 0;
  @Input() couponDiscount = 0;
  @Input() appliedCouponCode: string | null = null;
  @Input() total = 0;
  @Input() showNote = true;
}
