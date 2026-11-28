import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

/** Sidebar price filter (a foldable group): two thumbs on one track, from 0 to `ceiling`. */
@Component({
  selector: 'app-price-range-filter',
  imports: [DecimalPipe, TranslateModule],
  templateUrl: './price-range-filter.component.html',
})
export class PriceRangeFilterComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() title = 'products.price';
  @Input() ceiling = 1000;
  @Input() step = 1;
  @Input() from = 0;
  @Input() to = 1000;
  /** Shows "Reset" when a limit is set. */
  @Input() active = false;

  /** Folded by clicking the title. */
  collapsed = false;

  @Output() fromChange = new EventEmitter<string>();
  @Output() toChange = new EventEmitter<string>();
  @Output() reset = new EventEmitter<void>();

  // Track fill between the two thumbs, as percentages of the range.
  get fillLeft(): number {
    return (this.from / this.ceiling) * 100;
  }

  get fillRight(): number {
    return 100 - (this.to / this.ceiling) * 100;
  }
}
