import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';

/**
 * "Our clients" logo strip (home.clients). `.clients` is the base, `.clients1`…`.clients6` re-skin it:
 * 1 scrolling marquee · 2 logo grid · 3 dark marquee · 4 cards with names · 5 compact strip · 6 split header + grid.
 */
@Component({
  selector: 'app-clients-section',
  imports: [ShowImgPipe, TranslateModule],
  templateUrl: './clients-section.component.html',
})
export class ClientsSectionComponent {
  @Input() clients: any[] = [];
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;

  /** Designs whose logos scroll endlessly (the list is doubled so the loop is seamless). */
  get isMarquee(): boolean {
    return this.variant === 1 || this.variant === 3 || this.variant === 5;
  }

  get logos(): any[] {
    return this.isMarquee ? this.clients.concat(this.clients) : this.clients;
  }
}
