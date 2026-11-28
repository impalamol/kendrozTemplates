import { Component, Input, inject, signal } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { ProductsService } from '../../pages/custom/products/products.service';

/**
 * Product page widget: the customer types a pincode and sees Delhivery's estimated delivery cost for this
 * product to that pincode (BaseApi Shipment/EstimateDeliveryCost). Only ever available when the product's
 * vendor has Delhivery configured as their active delivery partner - any other partner, or none, simply
 * reports unavailable.
 */
@Component({
  selector: 'app-delivery-cost-check',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './delivery-cost-check.component.html',
})
export class DeliveryCostCheckComponent {
  @Input({ required: true }) productId!: number;

  private readonly productsService = inject(ProductsService);

  pinCode = '';
  loading = signal(false);
  amount = signal<number | null>(null);
  checked = signal(false);
  unavailable = signal(false);
  formatError = signal(false);

  check(): void {
    const digits = (this.pinCode || '').replace(/\D/g, '');
    if (digits.length !== 6) {
      this.formatError.set(true);
      this.checked.set(false);
      this.amount.set(null);
      this.unavailable.set(false);
      return;
    }

    this.formatError.set(false);
    this.loading.set(true);
    this.productsService.estimateDeliveryCost(this.productId, digits).subscribe({
      next: (result) => {
        this.loading.set(false);
        this.checked.set(true);
        if (result?.available && result.amount != null) {
          this.amount.set(result.amount);
          this.unavailable.set(false);
        } else {
          this.amount.set(null);
          this.unavailable.set(true);
        }
      },
      error: () => {
        this.loading.set(false);
        this.checked.set(true);
        this.amount.set(null);
        this.unavailable.set(true);
      },
    });
  }
}
