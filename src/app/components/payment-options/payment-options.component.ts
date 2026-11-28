import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-payment-options',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './payment-options.component.html',
})
export class PaymentOptionsComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() methods: any[] = [];
  @Input() selected: any = null;

  @Output() select = new EventEmitter<any>();
}
