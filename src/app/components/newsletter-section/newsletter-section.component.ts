import { Component, Input, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { NewsletterForm } from '../../shared/newsletter-subscribe';

@Component({
  selector: 'app-newsletter-section',
  imports: [TranslateModule, FormsModule],
  providers: [NewsletterForm],
  templateUrl: './newsletter-section.component.html',
})
export class NewsletterSectionComponent {
  @Input() perks: any[] = [];
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  /** The email box: subscribes the visitor to this store's newsletter. */
  readonly newsletter = inject(NewsletterForm);
}
