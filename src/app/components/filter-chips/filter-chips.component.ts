import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

export interface FilterChip {
  key: string;
  label: string;
  remove: () => void;
}

/** Active filters as pills: × on a pill removes that filter, "Clear all" removes every one. */
@Component({
  selector: 'app-filter-chips',
  imports: [TranslateModule],
  templateUrl: './filter-chips.component.html',
})
export class FilterChipsComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() chips: FilterChip[] = [];
  @Output() clearAll = new EventEmitter<void>();
}
