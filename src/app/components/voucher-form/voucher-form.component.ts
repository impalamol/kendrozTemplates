import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-voucher-form',
  // Hidden in the admin's design preview, which is view only (styles.scss: body.previewMode).
  host: { 'data-preview-action': '' },
  standalone: true,
  imports: [SharedModule],
  templateUrl: './voucher-form.component.html',
})
export class VoucherFormComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() couponInput = '';
  @Input() couponError = '';
  @Input() couponLoading = false;
  @Input() hasCoupons = false;
  @Input() appliedCouponCode: string | null = null;

  @Output() couponInputChange = new EventEmitter<string>();
  @Output() apply = new EventEmitter<void>();
  @Output() viewCoupons = new EventEmitter<void>();
  @Output() remove = new EventEmitter<void>();
}
