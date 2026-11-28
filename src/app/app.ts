/**
 * Root Component — the top-level component rendered on every page.
 *
 * Responsibilities:
 * 1. Loads global enum/lookup data (via EnumDataStore) needed by dropdowns.
 * 2. Restores the user's login state from localStorage (via LoginStore).
 * 3. Fetches the user's wishlist data when logged in.
 * 4. Updates page <title> and <meta> tags for SEO on every navigation.
 * 5. Conditionally shows the navbar, footer, and enquiry form (hidden on login page).
 */
import { Component, DestroyRef, effect, HostBinding, inject, PLATFORM_ID, untracked, ViewChild } from '@angular/core';
import { NavigationStart, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { BaseService } from './sharedBase/baseService';
import { HelperService } from './shared/helperService';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '../environments/environment';
import { SharedModule } from './shared/shared.module';

/** The robots meta value: environment.seoCrawling turns search-engine indexing on or off. */
const ROBOTS_CONTENT = environment.seoCrawling ? 'index, follow' : 'noindex, nofollow';

import { StorageService } from './core/storage.service';
import { FooterComponent } from './components/footer/footer.component';
import { ImpersonationBannerComponent } from './components/impersonation-banner/impersonation-banner.component';
import { EnquiryFormComponent } from './components/enquiry-form/enquiry-form.component';
import { LayoutSwitcherComponent } from './components/layout-switcher/layout-switcher.component';
import { EnumDataStore } from './enum-data.store';
import { LoginStore } from './components/auth-system/login.store';
import { WishListStore } from './pages/custom/wishLists/wishLists.store';
import { VariantStore } from './variant.store';
import { THEME_NAMES, VariantConfigService } from './variant-config.service';
import { trackNavbarOffset } from './shared/navbar-offset';
import { keepPreviewVendorId } from './shared/preview-vendor';
import { StoreLanguages } from './shared/store-languages';
import { LookService } from './core/look.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SharedModule, FooterComponent, EnquiryFormComponent, ImpersonationBannerComponent, LayoutSwitcherComponent],
  templateUrl: './app.html',
})
export class App {
  /** Reference to the enquiry form component (opened from navbar). */
  @ViewChild('enquiryForm') enquiryForm!: EnquiryFormComponent;

  title = 'Kendroz.Angular';
  /** The user whose wishlist the store currently holds (0 = none), so a different login reloads it. */
  private wishlistUserId = 0;
  /** Controls whether the main content is shown (waits for enum data to load). */
  loadComponent = false;

  /** Whether the current user is logged in. */
  isUserLoggedIn = false;

  /** Whether login + role data has finished loading. */
  loginLoadingComplete = false;

  // --- Injected stores ---
  readonly enumStore = inject(EnumDataStore);
  readonly loginStore = inject(LoginStore);
   readonly wishListStore = inject(WishListStore);
  readonly variantStore = inject(VariantStore);
  private readonly variantConfig = inject(VariantConfigService);
  private readonly storeLanguages = inject(StoreLanguages);
  /** Applies the site-wide look (data-look) as soon as the app starts. */
  private readonly look = inject(LookService);

  private readonly document = inject(DOCUMENT);

  /** The route path without query params/fragment, so /login?returnUrl=... still counts as the login page. */
  get currentPath(): string {
    return this.router.url.split('?')[0].split('#')[0];
  }

  /** Brand color palette (public/config/variant-config.json common.theme), applied via [data-theme] in theme.scss. */
  @HostBinding('attr.data-theme')
  get dataTheme(): string {
    const themeName = THEME_NAMES[(this.variantStore.theme() ?? 1) - 1] ?? 'default';
    this.document.body.setAttribute('data-theme', themeName);
    return themeName;
  }

  constructor(
    private translate: TranslateService,
    public router: Router,
    private metaService: Meta,
    private titleService: Title,

    private storageService: StorageService,
    private http: HttpClient,
    public helperService: HelperService
  ) {
    // Tracked here (not per-page) so every route gets an accurate --navbar-offset from the
    // start, instead of relying on whichever page component happens to set it first.
    trackNavbarOffset();

    // Admin "Preview" links open the site with ?design=...: keep it in the URL on every page.
    keepPreviewVendorId();
    // ...and it is view only: body.previewMode hides every user action (styles.scss). Set during SSR too, so the
    // buttons never flash in.
    if (this.variantConfig.isPreview) {
      this.document.body.classList.add('previewMode');
    }

    // Apply saved theme class to <body> (only in the browser, not during SSR)
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const savedTheme = this.storageService.getItem('app-theme') || 'default';
      document.body.classList.add(`${savedTheme}-theme`);
    }

    // Share helperService with the static BaseService so all services can access it
    BaseService.setHelperService(helperService);

    // The visitor's language: their saved choice when this store offers it, else the store's default (the first of
    // its DefaultLanguage). Saved, so the API's Lang header (AuthInterceptor) asks for the same language.
    const lang = this.storeLanguages.resolve(this.storageService.getItem('selectedLang'));
    if (this.storageService.getItem('selectedLang') !== lang) this.storageService.setItem('selectedLang', lang);
    this.translate.setDefaultLang(lang);

    // Restore login state from localStorage so loginStore.loginInfo isn't left
    // at its initial empty value after a page refresh/SSR reload.
    this.loginStore.getLoginInfo();

    // The navbar reads this on every page, not just the home page, so load it here too.
    this.variantStore.load();

    /**
     * Reactive effect — runs whenever any of the signals it reads change.
     * This watches for:
     * - Enum data finishing loading → show content
     * - Login state changes → set up user info and fetch roles/wishlist
     */
    effect(() => {
      // Show the page once enum lookup data is available
      if (this.enumStore.pageData.data()) {
        this.helperService.enumDataList = this.enumStore.pageData.data();
        this.loadComponent = true;
      }

      // When a user is logged in, set up their session data
      if (this.loginStore.loginInfo().userInfo?.token) {
        const userInfo = this.loginStore.loginInfo().userInfo;
        this.isUserLoggedIn = !!userInfo?.userInfo?.[0];
        BaseService.userInfo = userInfo?.userInfo?.[0];
        this.loginLoadingComplete = true;
      }
      // The header's wishlist count reads this store. Load it for the logged-in user, and reload it when
      // a different user logs in without the page being reloaded (it used to load once and keep the
      // previous user's items); empty it on log-out.
      const wishlistUserId = this.loginStore.loginInfo().userInfo?.token
        ? this.loginStore.loginInfo().userInfo?.userInfo?.[0]?.id ?? 0
        : 0;
      if (wishlistUserId !== this.wishlistUserId) {
        this.wishlistUserId = wishlistUserId;
        untracked(() => {
          this.wishListStore.clearList();
          if (wishlistUserId) this.wishListStore.loadList({ AppUserId: wishlistUserId });
        });
      }
    });
  }

  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    // Trigger wishlist data load (the store only fetches once)

    // Listen for route changes and update SEO meta tags
    this.router.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event: any) => {
        if (event instanceof NavigationStart) {
          this.setSeo(event.url);
        }
      });

    // Keep LoginStore in sync with helperService.clearInfo() (called by every
    // 401 handler / logout). Without this, LoginStore.loginInfo.isUserLoggedIn
    // stays stale `true` after a 401 clears the real session, so the login
    // page's "already logged in" auto-redirect fires again immediately and
    // bounces the user straight back to the page that just 401'd.
    this.helperService.loginChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event: string) => {
        if (event === 'logout') {
          this.loginStore.clearLogin();
        }
      });
  }

  /** Opens the enquiry form dialog (triggered from navbar button). */
  openEnquiryForm(): void {
    this.enquiryForm.open();
  }

  /** Handles the submit event from the enquiry form. */
  handleEnquirySubmit(_payload: any): void {
    // Enquiry submitted — handled by the form component
  }

  /**
   * Fetches SEO metadata from the API for the given route path
   * and updates the page's <title> and <meta> tags.
   */
  public setSeo(path: string): void {
    // The site root ("/") is the home page: the API rejects an empty name with 400.
    const name = path.replace('/', '') || 'home';
    const params = new HttpParams().set('name', name);
    const fallbackTitle = () =>
      this.titleService.setTitle(this.variantConfig.templateName() || this.variantConfig.vendorName() || 'Kendroz');
    this.http.get<any[]>(`${environment.apiBaseUrl}Seo/Search`, { params })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        // A failed SEO lookup must never break the page (during SSR an unhandled error stops the server).
        error: () => fallbackTitle(),
        next: (seos) => {
        if (seos?.length) {
          const seoVal = seos[0];
          this.titleService.setTitle(seoVal?.title || this.variantConfig.vendorName() || 'Kendroz');
          this.metaService.updateTag({ name: 'keywords', content: seoVal?.keyWords || '' });
          this.metaService.updateTag({ name: 'description', content: seoVal?.description || '' });
          this.metaService.updateTag({ property: 'og:title', content: seoVal?.title || '' });
          this.metaService.updateTag({ property: 'og:type', content: seoVal?.ogType || 'website' });
          this.metaService.updateTag({ property: 'og:url', content: seoVal?.url || '' });
          this.metaService.updateTag({ property: 'og:image', content: seoVal?.imageUrl || '' });
          this.metaService.updateTag({ property: 'og:description', content: seoVal?.description || '' });
          this.metaService.updateTag({ name: 'robots', content: ROBOTS_CONTENT });
        } else if (name === 'home') {
          // Home has no SEO record yet: the web template's own name, instead of index.html's static title.
          fallbackTitle();
        }
        },
      });
  }

  /** Toast icon per MessageService severity. */
  toastIcon(severity?: string): string {
    return TOAST_ICONS[severity ?? 'info'] ?? TOAST_ICONS['info'];
  }

  /** Toast colour class per severity (toastSuccess, toastWarn, toastError, toastInfo). */
  toastTone(severity?: string): string {
    const tone = severity === 'success' || severity === 'warn' || severity === 'error' ? severity : 'info';
    return 'toast' + tone[0].toUpperCase() + tone.slice(1);
  }

  /** Fallback toast title (i18n key) when a message has no summary. */
  toastTitle(severity?: string): string {
    return `alerts.${severity === 'warn' || severity === 'error' || severity === 'success' ? severity : 'info'}`;
  }
}

const TOAST_ICONS: Record<string, string> = {
  success: 'ri-checkbox-circle-fill',
  info: 'ri-information-fill',
  warn: 'ri-alert-fill',
  error: 'ri-close-circle-fill',
  secondary: 'ri-notification-3-fill',
  contrast: 'ri-notification-3-fill',
};
