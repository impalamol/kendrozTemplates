import { ApplicationRef, Component, DOCUMENT, HostListener, afterNextRender, computed, inject, signal } from '@angular/core';
import { VariantStore } from '../../variant.store';
import { VariantConfig, THEME_NAMES } from '../../variant-config.service';
import { ColorModeService } from '../../core/color-mode.service';
import { LookName, LookService } from '../../core/look.service';

interface SwitchField {
  key: string;
  label: string;
  /** Selectable design numbers. */
  options: number[];
}

interface SwitchGroup {
  group: keyof VariantConfig;
  label: string;
  fields: SwitchField[];
}

const SIX = [1, 2, 3, 4, 5, 6];
const field = (key: string, label: string, options = SIX): SwitchField => ({ key, label, options });

/**
 * TEMPORARY design-review tool: a floating button that opens a panel listing every admin-selectable design
 * (VariantConfig) so each one can be previewed live. Changes stay in memory only (VariantStore.setVariant) and
 * are lost on reload; the published web template is untouched. Remove <app-layout-switcher> from app.html
 * before going live.
 */
@Component({
  selector: 'app-layout-switcher',
  templateUrl: './layout-switcher.component.html',
})
export class LayoutSwitcherComponent {
  readonly variantStore = inject(VariantStore);
  readonly colorMode = inject(ColorModeService);
  readonly lookService = inject(LookService);

  /** Site-wide looks (common.look). */
  readonly looks: { name: LookName; label: string; icon: string }[] = [
    { name: 'modern', label: 'Modern', icon: 'ri-layout-4-line' },
    { name: 'glossy', label: 'Glossy', icon: 'ri-drop-line' },
    { name: 'genz', label: 'Gen Z', icon: 'ri-fire-line' },
    { name: 'luxe', label: 'Luxe', icon: 'ri-vip-diamond-line' },
  ];
  readonly themeNames = THEME_NAMES;
  readonly open = signal(false);

  constructor() {
    const appRef = inject(ApplicationRef);
    const root = inject(DOCUMENT).documentElement;
    // index.html marks a tab that has picks (html.previewBoot): the app then renders fresh instead of hydrating
    // (main.ts), so the picks are applied before the first render and the page is revealed once drawn.
    const previewBoot = root.classList.contains('previewBoot');
    if (previewBoot) this.restorePicks();
    afterNextRender(async () => {
      if (previewBoot) {
        root.classList.remove('previewBoot');
        return;
      }
      // No picks at load: nothing to restore early. (Waiting for hydration keeps variant classes consistent.)
      await appRef.whenStable();
      this.restorePicks();
    });
  }

  /** This tab's saved picks, then a ?overall=3 link (design 3 in every section, kept for the tab). */
  private restorePicks(): void {
    this.variantStore.restorePreviewVariants();
    const overall = Number(new URLSearchParams(window.location.search).get('overall'));
    if (overall > 0) this.applyAll(overall);
  }

  readonly groups: SwitchGroup[] = [
    {
      group: 'common',
      label: 'Global',
      fields: [
        field('theme', 'Colour theme', THEME_NAMES.map((_, i) => i + 1)),
        field('navbar', 'Navbar'),
        field('footer', 'Footer'),
        field('productCard', 'Product card', [0, 1, 2, 3, 4, 5, 6, 7, 8]),
      ],
    },
    {
      group: 'home',
      label: 'Home page',
      fields: [
        field('hero', 'Hero'),
        field('gridShowcase', 'Showcase'),
        field('collectionCard', 'Categories'),
        field('brands', 'Brands'),
        field('collections', 'Collections'),
        field('promoBanner', 'Promo banner'),
        field('aboutSection', 'About'),
        field('newsletter', 'Newsletter'),
        field('clients', 'Clients'),
        field('testimonials', 'Testimonials'),
      ],
    },
    {
      group: 'products',
      label: 'Products',
      fields: [
        field('shopToolbar', 'Toolbar'),
        field('filterOptionGroup', 'Filters'),
        field('filterChips', 'Filter chips'),
        field('listPager', 'Pagination'),
        field('emptyState', 'Empty state'),
        field('productGallery', 'Gallery'),
        field('productInfo', 'Product info'),
        field('productReviews', 'Reviews'),
        field('otherProductsCard', 'Related cards'),
        field('listLayout', 'List page layout', [1, 2, 3, 4]),
        field('detailLayout', 'Product page layout', [1, 2, 3, 4]),
      ],
    },
    {
      group: 'cart',
      label: 'Cart & checkout',
      fields: [
        field('cartItem', 'Cart item'),
        field('orderSummary', 'Order summary'),
        field('voucherForm', 'Voucher'),
        field('deliveryCheck', 'Delivery check'),
        field('cartEmpty', 'Empty cart'),
        field('checkoutStepper', 'Stepper'),
        field('addressList', 'Addresses'),
        field('paymentOptions', 'Payment'),
        field('pageLayout', 'Cart page layout', [1, 2, 3, 4]),
      ],
    },
    {
      group: 'wishlist',
      label: 'Wishlist',
      fields: [field('wishlistCard', 'Card'), field('wishlistEmpty', 'Empty')],
    },
    {
      group: 'blog',
      label: 'Blog',
      fields: [field('blogList', 'List'), field('blogView', 'Article')],
    },
    { group: 'account', label: 'My orders', fields: [field('account', 'Orders layout', [1, 2, 3, 4])] },
    { group: 'about', label: 'About page', fields: [field('about', 'Layout')] },
    { group: 'contact', label: 'Contact page', fields: [field('contact', 'Layout')] },
    { group: 'faq', label: 'FAQ page', fields: [field('faq', 'Layout')] },
    { group: 'privacyPolicy', label: 'Privacy page', fields: [field('privacyPolicy', 'Layout', [1, 2, 3])] },
    { group: 'termCondition', label: 'Terms page', fields: [field('termCondition', 'Layout', [1, 2, 3])] },
    { group: 'brands', label: 'Brands page', fields: [field('brandList', 'Grid')] },
    { group: 'collections', label: 'Collections page', fields: [field('collectionList', 'Grid')] },
    { group: 'categoryPage', label: 'Categories page', fields: [field('categoryList', 'Grid')] },
    { group: 'testimonialsPage', label: 'Testimonials page', fields: [field('testimonialList', 'Layout')] },
  ];

  /** The design in use; a missing key counts as 1 (as VariantStore does); null = "No Design". */
  current(group: keyof VariantConfig, key: string): number | null {
    const value = (this.variantStore.pageData.data() as any)?.[group]?.[key];
    if (value === undefined) return 1;
    return value === '' ? null : value;
  }

  choose(group: keyof VariantConfig, key: string, value: number | null): void {
    this.variantStore.setVariant(group, key, value);
  }

  /** Highest design number any section offers (the "overall layout" dropdown goes up to it). */
  /**
   * Overall layouts 1-6: the designs every page has. (The product card alone has more - pick those in its own row.)
   */
  readonly overallOptions = [1, 2, 3, 4, 5, 6];

  /** The design every section currently shows (0 = mixed), so the dropdown reflects the live layout. */
  readonly overall = computed(() => {
    const fields = this.groups.flatMap((g) =>
      g.fields.filter((f) => !(g.group === 'common' && f.key === 'theme')).map((f) => ({ g: g.group, f })),
    );
    return (
      this.overallOptions.find((n) =>
        fields.every(({ g, f }) => this.current(g, f.key) === Math.min(n, Math.max(...f.options.filter((o) => o > 0)))),
      ) ?? 0
    );
  });

  /** Clears every preview pick (layout, look) and reloads the published design. */
  resetPreview(): void {
    this.variantStore.clearPreviewVariants();
    this.lookService.setPreview(null);
    if (typeof window !== 'undefined') window.location.reload();
  }

  /**
   * Switches every section (except the colour theme) to design `n`; a section with fewer designs takes its
   * highest one, so "8" still gives every section its last design.
   */
  applyAll(value: string | number): void {
    const n = Number(value);
    if (!n) return;
    for (const group of this.groups) {
      for (const field of group.fields) {
        if (group.group === 'common' && field.key === 'theme') continue;
        const options = field.options.filter((o) => o > 0);
        this.variantStore.setVariant(group.group, field.key, Math.min(n, Math.max(...options)));
      }
    }
  }

  optionLabel(group: keyof VariantConfig, key: string, value: number): string {
    if (group === 'common' && key === 'theme') return this.themeNames[value - 1] ?? String(value);
    if (group === 'common' && key === 'productCard' && value === 0) return 'Store';
    return String(value);
  }

  @HostListener('document:keydown.escape')
  close(): void {
    this.open.set(false);
  }
}
