import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ScrollIntoViewDirective } from '../../shared/Directive/scroll-into-view.directive';

export interface BreadcrumbLink {
  label?: string | null;
  link?: string;
}

/** Plain "Home / ... / Current page" trail, styled to match the Contacts page's breadcrumb. */
@Component({
  selector: 'app-page-breadcrumb',
  imports: [RouterLink, TranslateModule, ScrollIntoViewDirective],
  templateUrl: './page-breadcrumb.component.html',
})
export class PageBreadcrumbComponent {
  /** Trail after the home link; the last entry is shown as the active page. */
  @Input() links: BreadcrumbLink[] = [];
  /** Value passed to libScrollIntoView's scrollTrigger, so the page scrolls to top when it changes. */
  @Input() scrollTrigger: any;
}
