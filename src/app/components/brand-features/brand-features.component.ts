import { Component, computed, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { BrandFeatureStore } from '../../pages/custom/brandFeatures/brandFeatures.store';

/** The home page's brand features: the store's active BrandFeature rows (Admin > Brand Features), in their sort order. */
@Component({
  selector: 'app-brand-features',
  imports: [TranslateModule],
  templateUrl: './brand-features.component.html',
})
export class BrandFeaturesComponent {
  private readonly store = inject(BrandFeatureStore);

  readonly features = computed(() =>
    [...this.store.list.entities()].sort((a, b) =>
      (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER) || (a.id ?? 0) - (b.id ?? 0)));

  constructor() {
    this.store.loadList(null);
  }

  /** The icon's Remix Icon class (e.g. ri-truck-line); a check-circle when the feature has none. */
  iconClass(icon?: string | null): string {
    return (icon || '').trim() || 'ri-checkbox-circle-line';
  }
}
