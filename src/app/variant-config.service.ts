import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PlatformLocation } from '@angular/common';
import { Observable, catchError, map, shareReplay, tap } from 'rxjs';
import { environment } from '../environments/environment';
import { ShowImgPipe } from './shared/pipes/show-img.pipe';
import { storeDomain } from './shared/store-domain';
import { baseHref } from './shared/base-href';
import { PREVIEW_PARAM } from './shared/preview-param';
import { Vendor } from './core/model';
import { StoreLanguages } from './shared/store-languages';


/** A variant field's value: the design number, or null/"" for "No Design" (picked in the admin's
 * vendorConfigurationDesigns editor) - the storefront skips that section entirely when it's set. */
type V<N extends number> = N | null | '';

export interface VariantConfig {
  common: {
    /** Not read by any page yet. */
    theme: V<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11>;
    /** Read by NavbarComponent (shown on every page). */
    navbar: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by FooterComponent (shown on every page). */
    footer: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** 0 = the store's own card, 1-8 = the KENDROZ1 designs: product list and the home page's New Arrivals. */
    productCard: V<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>;
    /** Site-wide look applied to every page: 1 modern, 2 glossy, 3 Gen Z, 4 luxe. Optional - missing means 1. */
    look?: V<1 | 2 | 3 | 4>;
  };

 // One group per page, holding every switch on that page.
  home: {
    hero: V<1 | 2 | 3 | 4 | 5 | 6>;
    gridShowcase: V<1 | 2 | 3 | 4 | 5 | 6>;
    brands: V<1 | 2 | 3 | 4 | 5 | 6>;
    collections: V<1 | 2 | 3 | 4 | 5 | 6>;
    collectionCard: V<1 | 2 | 3 | 4 | 5 | 6>;
    promoBanner: V<1 | 2 | 3 | 4 | 5 | 6>;
    testimonials: V<1 | 2 | 3 | 4 | 5 | 6>;
    clients: V<1 | 2 | 3 | 4 | 5 | 6>;
    aboutSection: V<1 | 2 | 3 | 4 | 5 | 6>;
    strengthsSection: V<1 | 2 | 3 | 4 | 5 | 6>;
    newsletter: V<1 | 2 | 3 | 4 | 5 | 6>;
  };
  products: {
    productGallery: V<1 | 2 | 3 | 4 | 5 | 6>;
    productReviews: V<1 | 2 | 3 | 4 | 5 | 6>;
    productInfo: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by ShopToolbarComponent (the product list's count/search/sort/view-toggle bar). */
    shopToolbar: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by FilterChipsComponent (the product list's active-filter pills). */
    filterChips: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by FilterOptionGroupComponent and PriceRangeFilterComponent (the product list's sidebar filters). */
    filterOptionGroup: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by ListPagerComponent (the product list's pagination bar). */
    listPager: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by EmptyStateComponent (shown by the product list when nothing matches). */
    emptyState: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by OtherProductsCardComponent (the product page's "Frequently Bought Together" / "Other Products" cards). */
    otherProductsCard: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Page layout of the product list (/product): 1 top filter deck, 2 floating sidebar, 3 category hero + drawer, 4 featured mosaic. Optional (missing = 1). */
    listLayout?: V<1 | 2 | 3 | 4>;
    /** Page layout of the product page: 1 classic split, 2 immersive gallery, 3 centred editorial, 4 info-first. Optional (missing = 1). */
    detailLayout?: V<1 | 2 | 3 | 4>;
  };
  cart: {
    /** Read by CartItemComponent (one line in the cart). */
    cartItem: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by OrderSummaryComponent (subtotal/shipping/tax/discount/total card). */
    orderSummary: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by EmptyStateComponent (shown when the cart has nothing in it). */
    cartEmpty: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by VoucherFormComponent (the discount-voucher input on the cart page). */
    voucherForm: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by DeliveryCheckComponent (the "Check delivery & GST" pincode box). */
    deliveryCheck: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by CheckoutStepperComponent (the 4-step progress bar). */
    checkoutStepper: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by AddressListComponent (saved addresses + add-new form, checkout step 1). */
    addressList: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Read by PaymentOptionsComponent (payment-method cards, checkout step 2). */
    paymentOptions: V<1 | 2 | 3 | 4 | 5 | 6>;
    /** Page layout of the cart: 1 two columns, 2 summary on top, 3 summary left, 4 item gallery + floating summary. Optional (missing = 1). */
    pageLayout?: V<1 | 2 | 3 | 4>;
  };
  wishlist: {
    wishlistCard: V<1 | 2 | 3 | 4 | 5 | 6>;
    wishlistEmpty: V<1 | 2 | 3 | 4 | 5 | 6>;
  };
  // Not read by any page yet (no layouts built for these pages).
  /** Read by the My Orders list: 1 card grid, 2 timeline, 3 table rows, 4 compact tiles. */
  account: { account: V<1 | 2 | 3 | 4 | 5 | 6> };
  about: { about: V<1 | 2 | 3 | 4 | 5 | 6> };
  contact: { contact: V<1 | 2 | 3 | 4 | 5 | 6> };
  faq: { faq: V<1 | 2 | 3 | 4 | 5 | 6> };
  blog: {
    blogList: V<1 | 2 | 3 | 4 | 5 | 6>;
    blogView: V<1 | 2 | 3 | 4 | 5 | 6>;
  };
  /** Read by PrivacyPoliciesListComponent (the Privacy Policy page). */
  privacyPolicy: { privacyPolicy: V<1 | 2 | 3 | 4 | 5 | 6> };
  /** Read by TermConditionsListComponent (the Terms & Conditions page). */
  termCondition: { termCondition: V<1 | 2 | 3 | 4 | 5 | 6> };
  /** Read by BrandsListComponent (the dedicated /brands page). */
  brands: { brandList: V<1 | 2 | 3 | 4 | 5 | 6> };
  /** Read by CollectionsListComponent (the dedicated /collections page). */
  collections: { collectionList: V<1 | 2 | 3 | 4 | 5 | 6> };
  /** Read by CategoriesListComponent (the dedicated /categories page). */
  categoryPage: { categoryList: V<1 | 2 | 3 | 4 | 5 | 6> };
  /** Read by TestimonialsListComponent (the dedicated /testimonials page). */
  testimonialsPage: { testimonialList: V<1 | 2 | 3 | 4 | 5 | 6> };
}

export const THEME_NAMES = ['default', 'ocean', 'sunset', 'forest', 'berry', 'amber', 'royal', 'teal', 'rose', 'graphite', 'plum'] as const;

/** common.look 1..4 -> html[data-look] (styles/base/_looks.scss). */
export const LOOK_NAMES = ['modern', 'glossy', 'genz', 'luxe'] as const;

/** sessionStorage key holding this tab's preview param, so preview survives the param being removed from the URL. */
const PREVIEW_STORAGE_KEY = 'previewDesign';

/**
 * Decodes the admin's preview param: base64 of "<vendor id>.<expires>.<signature>", signed by the API, which checks
 * it (X-Preview-Design header) before letting the preview browse without a login. Older links - base64 of
 * "<random number>-<vendor id>", or of a plain id - still show the design. Null: not a valid vendor id.
 */
function decodePreviewVendorId(encoded: string): number | null {
  try {
    const decoded = atob(encoded);
    const id = Number(decoded.includes('.') ? decoded.split('.')[0] : decoded.slice(decoded.lastIndexOf('-') + 1));
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

/** What VendorConfiguration/GetByDomain returns: the store's published VendorConfiguration (or, in preview, the vendor's design). */
interface WebTemplateResponse {
  id: number;
  name: string | null;
  vendorId: number;
  vendorName: string | null;
  /** The VariantConfig, as JSON text. */
  tempDetail: string | null;
  /** Uploaded files, as JSON text: [{ fileName, filePath, type }]. */
  logoImage: string | null;
  faviconImage: string | null;
  /** The vendor's record (no password, domain or slug). */
  vendor?: Vendor | null;
  /** The store's languages, comma-separated ("en,hi"); the first is the default. */
  defaultLanguage?: string | null;
}


/**
 * The site's look: the published VendorConfiguration of the store (vendor) whose Domain matches the domain the site is opened on
 * (BaseApi VendorConfiguration/GetByDomain). With no store / configuration for the domain, or when the API cannot be reached, it
 * falls back to public/config/variant-config.json. Loaded once per app (the app waits for it before starting, see
 * app.config.ts); every later getAll() reuses that result.
 *
 * A `?design=<base64 "random-vendorId">` query param (set by the admin's VendorConfigurationDesign "Preview" button) overrides
 * all of that for this load: it fetches that vendor's VendorConfigurationDesign record instead, so an admin can see
 * a design before it's tied to any domain's WebTemplate.
 */
@Injectable({
  providedIn: 'root'
})
export class VariantConfigService {
  private readonly http = inject(HttpClient);
  private readonly platformLocation = inject(PlatformLocation);
  private readonly showImg = new ShowImgPipe();
  /** The store's languages (DefaultLanguage), for the language menu and the API's Lang header. */
  private readonly storeLanguages = inject(StoreLanguages);
  private config$?: Observable<VariantConfig>;

  /** The store's logo and favicon URLs from its web template (null: none, keep the built-in ones). */
  readonly logoUrl = signal<string | null>(null);
  readonly faviconUrl = signal<string | null>(null);
  /** The store whose template is in use (null: the built-in variant-config.json). */
  readonly vendorName = signal<string | null>(null);
  /** The web template's own name (VendorConfiguration.Name), used as the home page's title when it has no SEO record. */
  readonly templateName = signal<string | null>(null);
  /** The id of that vendor (null: no web template match), for pages that need its full record (e.g. contact details). */
  readonly vendorId = signal<number | null>(null);
  /** That vendor's record from GetByDomain (contact details, address, ...; no password, domain or slug). */
  readonly vendor = signal<Vendor | null>(null);

  getAll(): Observable<VariantConfig> {
    return this.config$ ??= this.resolveConfig().pipe(shareReplay(1));
  }

  private resolveConfig(): Observable<VariantConfig> {
    return this.fromWebTemplate(this.previewVendorId()).pipe(catchError(() => this.fromFile()));
  }

  /** The domain the template is looked up by: environment.templateDomain when set (local testing), else the host. */
  get domain(): string {
    return storeDomain(this.platformLocation);
  }

  /**
   * The raw ?design=<base64 "random-vendorId"> preview param (null: not a preview). Read once, at start-up: from the URL,
   * else from this tab's sessionStorage, so removing it from the address bar and reloading stays in preview.
   * keepPreviewVendorId() puts it back in the URL after each navigation; exitPreview() ends it.
   */
  readonly previewVendorParam: string | null = this.readPreviewParam();

  /** Whether the site is showing an admin's design preview (the navbar shows a "Preview mode" badge). */
  get isPreview(): boolean {
    return this.previewVendorParam !== null;
  }

  /** Leaves preview: forgets it for this tab and reloads the current page without ?design. */
  exitPreview(): void {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
    } catch {
      // Storage blocked: the reload below still drops the URL param.
    }
    const url = new URL(window.location.href);
    url.searchParams.delete(PREVIEW_PARAM);
    window.location.replace(url.toString());
  }

  private readPreviewParam(): string | null {
    const fromUrl = new URLSearchParams(this.platformLocation.search || '').get(PREVIEW_PARAM);
    const isBrowser = typeof window !== 'undefined';
    if (fromUrl && decodePreviewVendorId(fromUrl)) {
      if (isBrowser) {
        try {
          sessionStorage.setItem(PREVIEW_STORAGE_KEY, fromUrl);
        } catch {
          // Storage blocked: the preview still works while the param stays in the URL.
        }
      }
      return fromUrl;
    }
    if (!isBrowser) return null;
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(PREVIEW_STORAGE_KEY);
    } catch {
      return null;
    }
    if (!saved || !decodePreviewVendorId(saved)) return null;
    // The param was removed from the URL: reload with it. The server rendered this page with the domain's own
    // design, and hydrating that HTML with the preview's (different) layouts leaves pages half-styled.
    const url = new URL(window.location.href);
    url.searchParams.set(PREVIEW_PARAM, saved);
    window.location.replace(url.toString());
    return saved;
  }

  /** The preview param, decoded to the vendor id (null: not a preview). */
  private previewVendorId(): number | null {
    return this.previewVendorParam ? decodePreviewVendorId(this.previewVendorParam) : null;
  }

  /**
   * The domain's web template; with a preview vendor id, GetByDomain returns that vendor's VendorConfigurationDesign
   * instead (same shape).
   */
  private fromWebTemplate(previewVendorId: number | null): Observable<VariantConfig> {
    const body = previewVendorId ? { domain: this.domain, vendorId: previewVendorId } : { domain: this.domain };
    return this.http.post<{ data?: WebTemplateResponse } & Partial<WebTemplateResponse>>(
      environment.apiBaseUrl + 'VendorConfiguration/GetByDomain', body).pipe(
      map((res) => {
        const template = (res?.data ?? res) as WebTemplateResponse;
        // A template without (valid) settings is no template: fall back to the file.
        const config = JSON.parse(template?.tempDetail || '') as VariantConfig;
        if (!config || typeof config !== 'object') throw new Error('Web template has no settings');
        this.logoUrl.set(this.fileUrl(template.logoImage));
        this.faviconUrl.set(this.fileUrl(template.faviconImage));
        this.vendorName.set(template.vendorName ?? null);
        this.templateName.set(template.name ?? null);
        this.vendorId.set(template.vendorId ?? null);
        this.vendor.set(template.vendor ?? null);
        this.storeLanguages.set(template.defaultLanguage);
        return config;
      }),
    );
  }

  private fromFile(): Observable<VariantConfig> {
    return this.http.get<VariantConfig>(baseHref(this.platformLocation) + 'config/variant-config.json').pipe(
      tap(() => {
        this.logoUrl.set(null);
        this.faviconUrl.set(null);
        this.vendorName.set(null);
        this.templateName.set(null);
        this.vendorId.set(null);
        this.vendor.set(null);
        this.storeLanguages.set(null);
      }),
    );
  }

  private fileUrl(files: string | null | undefined): string | null {
    return (files && this.showImg.transform(files)) || null;
  }
}
