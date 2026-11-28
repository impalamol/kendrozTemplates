import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

/** Previous / numbered pages / Next, with "Showing 1–24 of 60". Hidden when everything fits on one page. */
@Component({
  selector: 'app-list-pager',
  imports: [TranslateModule],
  templateUrl: './list-pager.component.html',
})
export class ListPagerComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() page = 1;
  @Input() pageCount = 1;
  @Input() from = 0;
  @Input() to = 0;
  @Input() total = 0;

  @Output() pageChange = new EventEmitter<number>();

  /** First, last, and the pages around the current one; null marks a gap ("…"). */
  get pages(): (number | null)[] {
    const out: (number | null)[] = [];
    for (let p = 1; p <= this.pageCount; p++) {
      if (p === 1 || p === this.pageCount || Math.abs(p - this.page) <= 1) {
        out.push(p);
      } else if (out[out.length - 1] !== null) {
        out.push(null);
      }
    }
    return out;
  }
}
