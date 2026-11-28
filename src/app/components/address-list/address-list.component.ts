import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { BillingAddress } from '../../core/model';

@Component({
  selector: 'app-address-list',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './address-list.component.html',
})
export class AddressListComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() addresses: BillingAddress[] = [];
  @Input() selectedAddress: BillingAddress | null = null;
  @Input() addNewAddress = false;
  /** Mutated directly by the add-address form's [(ngModel)] bindings - the caller owns this object. */
  @Input() newAddress: BillingAddress = {};

  @Output() selectAddress = new EventEmitter<BillingAddress>();
  @Output() editAddress = new EventEmitter<BillingAddress>();
  @Output() toggleAddNew = new EventEmitter<void>();
}
