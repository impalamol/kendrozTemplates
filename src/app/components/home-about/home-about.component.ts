import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';
import { About } from '../../core/model';
import { VariantConfigService } from '../../variant-config.service';

const SHORT_DESCRIPTION_MAX = 220;

@Component({
  selector: 'app-home-about',
  imports: [RouterLink, ShowImgPipe, TranslateModule],
  templateUrl: './home-about.component.html',
})
export class HomeAboutComponent {
  /** i18n fallback paragraphs, shown only until a vendor's own About record (with a description) loads. */
  @Input() paragraphs: string[] = [];
  /** This vendor's real About record (About/Get) - null while it's still loading or none exists yet. */
  @Input() about: About | null = null;
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;

  private readonly variantConfig = inject(VariantConfigService);
  // The store's own name from its web template; without one, "Kendroz" stands in the fallback paragraphs.
  get brandName(): string {
    return this.variantConfig.vendorName() || 'Kendroz';
  }

  /** A short teaser from the About record's description - just its first paragraph, as plain text, trimmed to
   * size - the full HTML belongs on the dedicated /abouts page, not this home-page preview. The description is
   * itself HTML (<p>...</p> paragraphs), so its first paragraph is found before stripping tags. */
  get shortDescription(): string {
    const description = this.about?.description?.trim();
    if (!description) return '';
    const firstBlock = description.split(/<\/p>/i)[0] ?? description;
    const plainText = firstBlock.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!plainText) return '';
    return plainText.length > SHORT_DESCRIPTION_MAX
      ? plainText.slice(0, SHORT_DESCRIPTION_MAX - 1).trimEnd() + '…'
      : plainText;
  }
}
