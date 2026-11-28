import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

/** Icon, heading and short text shown when a list has nothing to show. Buttons go in as content. */
@Component({
  selector: 'app-empty-state',
  imports: [TranslateModule],
  templateUrl: './empty-state.component.html',
})
export class EmptyStateComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  /** Remix Icon class, e.g. 'ri-box-3-line'. */
  @Input() icon = 'ri-box-3-line';
  @Input() title = '';
  @Input() text = '';
}
