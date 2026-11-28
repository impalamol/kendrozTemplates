import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './cart-item.component.html',
})
export class CartItemComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() item: any;
  @Input() undeliverableReason: string | null = null;

  @Output() qtyChange = new EventEmitter<'add' | 'remove'>();
  @Output() remove = new EventEmitter<void>();
}
