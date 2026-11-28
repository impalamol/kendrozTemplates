import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-checkout-stepper',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './checkout-stepper.component.html',
})
export class CheckoutStepperComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() currentStep = 1;
  @Input() labels = ['cart.checkout.stepShipping', 'cart.checkout.stepPayment', 'cart.checkout.stepReview', 'cart.checkout.stepComplete'];

  readonly icons = ['ri-map-pin-line', 'ri-bank-card-line', 'ri-file-list-3-line', 'ri-checkbox-circle-line'];

  get progressPercent(): number {
    return ((this.currentStep - 1) / Math.max(this.labels.length - 1, 1)) * 100;
  }
}
