import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { TranslateService } from '@ngx-translate/core';
import { DeliveryCheck } from '../../pages/custom/carts/carts.service';

@Component({
  selector: 'app-delivery-check',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './delivery-check.component.html',
})
export class DeliveryCheckComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() pinCodeInput = '';
  @Input() pinCodeError = '';
  @Input() deliveryLoading = false;
  @Input() delivery: DeliveryCheck | null = null;
  @Input() deliveryBlocked = false;
  @Input() supplyTypeNote = '';

  @Output() pinCodeInputChange = new EventEmitter<string>();
  @Output() check = new EventEmitter<void>();

  private readonly translate = inject(TranslateService);

  /** "Delivers to <pincode>, <city>, <state> in about N days." built from translated fragments. */
  get deliveryNote(): string {
    if (!this.delivery) return '';
    let text = this.translate.instant('cart.delivery.deliversTo', { pinCode: this.delivery.pinCode });
    if (this.delivery.city) text += this.translate.instant('cart.delivery.commaPart', { value: this.delivery.city });
    if (this.delivery.state) text += this.translate.instant('cart.delivery.commaPart', { value: this.delivery.state });
    if (this.delivery.deliveryDays) text += this.translate.instant('cart.delivery.inAboutDays', { days: this.delivery.deliveryDays });
    return text + '.';
  }
}
