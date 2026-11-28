import { patchState, signalStore, withComputed, withMethods } from '@ngrx/signals';
import { computed } from '@angular/core';
import { VariantConfigService } from './variant-config.service';
import { withPageData } from './shared/withPageData';
import type { VariantConfig } from './variant-config.service';

export type { VariantConfig };

/**
 * A field's raw value is 1 (missing key - an older saved record, or a brand new one, that
 * predates this field) when the key is `undefined`. It is left as null/'' as-is - the admin's
 * explicit "No Design" choice - so a template can skip rendering that section entirely. Never
 * coerce null/'' to 1: that would silently ignore "No Design" and keep showing the section.
 */
function orDefault1<N extends number>(value: N | null | '' | undefined): N | 1 | null {
  if (value === undefined) return 1;
  return value === '' ? null : value;
}

/**
 * Site-wide switch-variant config, loaded once from
 * public/config/variant-config.json. Inject this store and read e.g.
 * `variantStore.hero()` instead of hardcoding `[variant]="1"`, so every
 * *SwitchComponent's look is controlled from that one JSON file.
 *
 * A getter returns null when the admin picked "No Design" for that field - wrap its section in
 * `@if (variantStore.x())` so it's skipped instead of falling back to a default look.
 */
export const VariantStore = signalStore(
  { providedIn: 'root' },

  withPageData<VariantConfig, void, VariantConfigService>(
    'Variant',
    VariantConfigService,
    (service) => service.getAll(),
  ),

  // Every accessor keeps its flat name (`variantStore.hero()`, `variantStore.cartCard()`, ...); the JSON groups them
  // by page.
  withComputed(({ pageData }) => ({
    theme: computed(() => orDefault1(pageData.data()?.common?.theme)),
    navbar: computed(() => orDefault1(pageData.data()?.common?.navbar)),
    footer: computed(() => orDefault1(pageData.data()?.common?.footer)),
    productCard: computed(() => orDefault1(pageData.data()?.common?.productCard)),
    look: computed(() => orDefault1(pageData.data()?.common?.look) ?? 1),

    hero: computed(() => orDefault1(pageData.data()?.home?.hero)),
    gridShowcase: computed(() => orDefault1(pageData.data()?.home?.gridShowcase)),
    brands: computed(() => orDefault1(pageData.data()?.home?.brands)),
    collections: computed(() => orDefault1(pageData.data()?.home?.collections)),
    collectionCard: computed(() => orDefault1(pageData.data()?.home?.collectionCard)),
    promoBanner: computed(() => orDefault1(pageData.data()?.home?.promoBanner)),
    testimonials: computed(() => orDefault1(pageData.data()?.home?.testimonials)),
    clients: computed(() => orDefault1(pageData.data()?.home?.clients)),
    aboutSection: computed(() => orDefault1(pageData.data()?.home?.aboutSection)),
    strengthsSection: computed(() => orDefault1(pageData.data()?.home?.strengthsSection)),
    newsletter: computed(() => orDefault1(pageData.data()?.home?.newsletter)),

    productGallery: computed(() => orDefault1(pageData.data()?.products?.productGallery)),
    productReviews: computed(() => orDefault1(pageData.data()?.products?.productReviews)),
    productInfo: computed(() => orDefault1(pageData.data()?.products?.productInfo)),
    shopToolbar: computed(() => orDefault1(pageData.data()?.products?.shopToolbar)),
    filterChips: computed(() => orDefault1(pageData.data()?.products?.filterChips)),
    filterOptionGroup: computed(() => orDefault1(pageData.data()?.products?.filterOptionGroup)),
    listPager: computed(() => orDefault1(pageData.data()?.products?.listPager)),
    emptyState: computed(() => orDefault1(pageData.data()?.products?.emptyState)),
    otherProductsCard: computed(() => orDefault1(pageData.data()?.products?.otherProductsCard)),
    listLayout: computed(() => orDefault1(pageData.data()?.products?.listLayout) ?? 1),
    detailLayout: computed(() => orDefault1(pageData.data()?.products?.detailLayout) ?? 1),

    cartItem: computed(() => orDefault1(pageData.data()?.cart?.cartItem)),
    orderSummary: computed(() => orDefault1(pageData.data()?.cart?.orderSummary)),
    cartEmpty: computed(() => orDefault1(pageData.data()?.cart?.cartEmpty)),
    voucherForm: computed(() => orDefault1(pageData.data()?.cart?.voucherForm)),
    deliveryCheck: computed(() => orDefault1(pageData.data()?.cart?.deliveryCheck)),
    checkoutStepper: computed(() => orDefault1(pageData.data()?.cart?.checkoutStepper)),
    addressList: computed(() => orDefault1(pageData.data()?.cart?.addressList)),
    paymentOptions: computed(() => orDefault1(pageData.data()?.cart?.paymentOptions)),
    cartLayout: computed(() => orDefault1(pageData.data()?.cart?.pageLayout) ?? 1),

    wishlistCard: computed(() => orDefault1(pageData.data()?.wishlist?.wishlistCard)),
    wishlistEmpty: computed(() => orDefault1(pageData.data()?.wishlist?.wishlistEmpty)),

    account: computed(() => orDefault1(pageData.data()?.account?.account)),
    about: computed(() => orDefault1(pageData.data()?.about?.about)),
    contact: computed(() => orDefault1(pageData.data()?.contact?.contact)),
    faq: computed(() => orDefault1(pageData.data()?.faq?.faq)),
    blogList: computed(() => orDefault1(pageData.data()?.blog?.blogList)),
    blogView: computed(() => orDefault1(pageData.data()?.blog?.blogView)),
    privacyPolicy: computed(() => orDefault1(pageData.data()?.privacyPolicy?.privacyPolicy)),
    termCondition: computed(() => orDefault1(pageData.data()?.termCondition?.termCondition)),
    brandList: computed(() => orDefault1(pageData.data()?.brands?.brandList)),
    collectionList: computed(() => orDefault1(pageData.data()?.collections?.collectionList)),
    categoryList: computed(() => orDefault1(pageData.data()?.categoryPage?.categoryList)),
    /** Read by TestimonialsListComponent (the dedicated /testimonials page). */
    testimonialList: computed(() => orDefault1(pageData.data()?.testimonialsPage?.testimonialList)),
  })),

  // Live preview only (the floating layout switcher). Picks are kept for this browser tab (sessionStorage), so a
  // reload - e.g. after changing the language - keeps them; they never reach the API or the published template.
  withMethods((store) => {
    const apply = (group: string, key: string, value: number | null) => {
      const data = (store.pageData.data() ?? {}) as Record<string, any>;
      const next = { ...data, [group]: { ...(data[group] ?? {}), [key]: value } } as VariantConfig;
      patchState(store, (s: any) => ({ pageData: { ...s.pageData, data: next } }));
    };
    return {
      setVariant(group: keyof VariantConfig, key: string, value: number | null): void {
        apply(group, key, value);
        const saved = readPreviewVariants();
        saved[`${group}.${key}`] = value;
        writePreviewVariants(saved);
      },
      /** Re-applies this tab's switcher picks on top of the freshly loaded template (called at start-up). */
      restorePreviewVariants(only?: (path: string) => boolean): void {
        for (const [path, value] of Object.entries(readPreviewVariants())) {
          if (only && !only(path)) continue;
          const [group, key] = path.split('.');
          if (group && key) apply(group, key, value);
        }
      },
      /** Forgets this tab's switcher picks (the published template applies again after reload). */
      clearPreviewVariants(): void {
        writePreviewVariants({});
      },
    };
  }),
);

const PREVIEW_VARIANTS_KEY = 'previewVariants';

function readPreviewVariants(): Record<string, number | null> {
  if (typeof sessionStorage === 'undefined') return {};
  try {
    return JSON.parse(sessionStorage.getItem(PREVIEW_VARIANTS_KEY) || '{}') ?? {};
  } catch {
    return {};
  }
}

function writePreviewVariants(value: Record<string, number | null>): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(PREVIEW_VARIANTS_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked: picks last until reload.
  }
}
