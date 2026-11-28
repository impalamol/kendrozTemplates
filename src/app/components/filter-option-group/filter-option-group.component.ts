import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

export interface FilterOption {
  value: number;
  label: string;
}

/** One sidebar filter group: a title that folds it, a list of checkboxes, "Reset" and "+N more". */
@Component({
  selector: 'app-filter-option-group',
  imports: [TranslateModule],
  templateUrl: './filter-option-group.component.html',
})
export class FilterOptionGroupComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() title = '';
  @Input() options: FilterOption[] = [];
  @Input() selected: number[] = [];
  /** Long lists show this many, then "+N more"; 0 shows every option. */
  @Input() limit = 0;
  /** Whether "+N more" has been opened. */
  @Input() expanded = false;

  /** Folded by clicking the title. */
  collapsed = false;

  @Output() toggle = new EventEmitter<number>();
  @Output() reset = new EventEmitter<void>();
  @Output() expandedChange = new EventEmitter<boolean>();

  get visibleOptions(): FilterOption[] {
    return this.limit && !this.expanded ? this.options.slice(0, this.limit) : this.options;
  }

  get hiddenCount(): number {
    return this.limit ? Math.max(0, this.options.length - this.limit) : 0;
  }

  isSelected(value: number): boolean {
    return this.selected.includes(value);
  }
}
