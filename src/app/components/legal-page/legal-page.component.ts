import { Component, ElementRef, Input, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ScrollIntoViewDirective } from '../../shared/Directive/scroll-into-view.directive';

/** One piece of a section: a paragraph, a sub-heading or a bullet list. Text may hold simple HTML such as links. */
export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'subHeading'; text: string }
  | { type: 'list'; items: string[] };

export interface LegalSection {
  heading: string;
  content: LegalBlock[];
}

/**
 * Text page made of numbered sections (Privacy Policy, Terms & Conditions). `.legalPage` is the base,
 * `.legalPage1`…`.legalPage6` re-skin it (privacyPolicy / termCondition designs).
 */
@Component({
  selector: 'app-legal-page',
  imports: [ScrollIntoViewDirective, TranslateModule],
  templateUrl: './legal-page.component.html',
})
export class LegalPageComponent {
  private readonly host = inject(ElementRef<HTMLElement>);

  @Input() title = '';
  @Input() eyebrow = '';
  /** Design number (1-6). */
  @Input() variant: number | string = 1;
  @Input() sections: LegalSection[] = [];
  /** "Last updated" date text; hidden when empty. */
  @Input() updated = '';

  /**
   * Contents links scroll in place: with <base href="/"> a bare "#id" href would resolve against the site root
   * and leave the page.
   */
  scrollTo(index: number, event: Event): void {
    event.preventDefault();
    this.host.nativeElement.querySelector('#legal-' + index)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
