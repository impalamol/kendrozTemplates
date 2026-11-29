import { Component, HostListener, Input, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe, NgTemplateOutlet, SlicePipe, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { LoginStore } from '../auth-system/login.store';
import { BaseService } from '../../sharedBase/baseService';
import { CartsService } from '../../pages/custom/carts/carts.service';
import { WishListStore } from '../../pages/custom/wishLists/wishLists.store';
import { ProductStore } from '../../pages/custom/products/products.store';
import { CategoryStore } from '../../pages/user/categories/categories.store';
import { VariantConfigService } from '../../variant-config.service';
import { StorageService } from '../../core/storage.service';
import { StoreLanguages, englishFirst, nativeLanguageName } from '../../shared/store-languages';
import { StoreSocialLinks } from '../../shared/store-social-links';
import { StorefrontImpersonationService } from '../../shared/storefront-impersonation';
import { Product } from '../../core/model';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';
import { ColorModeService } from '../../core/color-mode.service';

type NavbarVariant = 1 | 2 | 3 | 4 | 5 | 6;

/** Designs with the announcement ticker above the header. */
const WITH_TOP_BAR: NavbarVariant[] = [1, 4];
/** Designs with the category chip rail under the main bar (page links move to its end). */
const WITH_BOTTOM_BAR: NavbarVariant[] = [1, 3, 4];
/** Designs with an always-visible search field (the rest open a search panel from an icon). */
const WITH_INLINE_SEARCH: NavbarVariant[] = [1, 3, 4];
/** Designs with the "All categories" mega-menu button. */
const WITH_CATEGORY_BUTTON: NavbarVariant[] = [1, 4, 6];

/**
 * Site header, shown on every page by the app root. One markup for all designs: `.navbar` is the base,
 * `.nav1`…`.nav6` (common.navbar) re-arrange and re-skin it.
 */
@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  standalone: true,
  imports: [TranslateModule, RouterModule, FormsModule, ShowImgPipe, NgTemplateOutlet, SlicePipe, DecimalPipe],
})
export class NavbarComponent {
  @Input() variant: NavbarVariant = 1;

  readonly loginStore = inject(LoginStore);
  /** Light / dark appearance (toggle in the header). */
  readonly colorMode = inject(ColorModeService);
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly cartsService = inject(CartsService);
  private readonly wishListStore = inject(WishListStore);
  private readonly siteTemplate = inject(VariantConfigService);
  private readonly translate = inject(TranslateService);
  private readonly storageService = inject(StorageService);
  private readonly impersonation = inject(StorefrontImpersonationService);
  private readonly productStore = inject(ProductStore);
  private readonly categoryStore = inject(CategoryStore);
  private readonly storeLanguages = inject(StoreLanguages);

  /** The store's social links (About record); networks without a URL are left out. */
  readonly socialLinks = inject(StoreSocialLinks).links;

  /** The store's languages, English first, each named in its own script ("ગુજરાતી"). */
  readonly languages = computed(() =>
    englishFirst(this.storeLanguages.codes()).map((code) => ({ code, label: nativeLanguageName(code) })),
  );
  readonly currentLang = signal(this.storeLanguages.resolve(this.storageService.getItem('selectedLang')));
  readonly currentLangLabel = computed(() => nativeLanguageName(this.currentLang()));

  /** The store's logo from its web template; without one the store name is shown. */
  readonly logoSrc = computed(() => this.siteTemplate.logoUrl());
  readonly logoAlt = computed(() => this.siteTemplate.vendorName() || 'Kendroz Filters Pvt Ltd'); // same fallback as the footer
  /** Opened from the admin's "Preview" button: shows the "Preview mode" badge with an Exit button. */
  readonly isPreview = this.siteTemplate.isPreview;

  readonly cartCount = signal(0);
  readonly wishlistCount = computed(() => {
    if (!this.loginStore.loginInfo.isUserLoggedIn()) return 0;
    const items = this.wishListStore.list.entities();
    return Array.isArray(items) ? items.length : 0;
  });

  /** "All Categories" menu (design 5): the store's categories. */
  readonly categoryLinks = computed(() =>
    this.categoryStore.list.entities().map((category) => ({
      href: ['/product/category', category.slug || category.id!],
      label: category.name || '',
    })),
  );

  readonly menuLinks = [
    { href: '/home', label: 'navbar.home' },
    { href: '/product', label: 'navbar.products' },
    { href: '/blogs', label: 'navbar.blogs' },
    { href: '/faqs', label: 'navbar.faqs' },
    { href: '/abouts', label: 'navbar.about' },
    { href: '/contacts', label: 'navbar.contact' },
  ];

  searchText = '';
  showError = false;
  suggestionsClosed = false;
  mobileOpen = false;
  searchOpen = false;
  categoriesOpen = false;

  private cartCountRequest?: Subscription;

  constructor() {
    effect(() => {
      const loggedIn = this.loginStore.loginInfo.isUserLoggedIn();
      untracked(() => (loggedIn ? this.refreshCartCount() : this.cartCount.set(0)));
    });

    BaseService.helperService.dataChange.pipe(takeUntilDestroyed()).subscribe((change) => {
      if (change === 'cart-change') this.refreshCartCount();
    });

    // Loaded once so live search suggestions and the category menu work from any page
    // (a second loadList is a no-op while the store is loading/loaded).
    this.productStore.loadList({});
    this.categoryStore.loadList({});
  }

  get hasTopBar(): boolean {
    return WITH_TOP_BAR.includes(this.variant);
  }

  get hasBottomBar(): boolean {
    return WITH_BOTTOM_BAR.includes(this.variant);
  }

  get hasCategoryButton(): boolean {
    return WITH_CATEGORY_BUTTON.includes(this.variant);
  }

  /** Announcement ticker messages (the store promises). */
  readonly announcements = [
    { icon: 'ri-truck-line', text: 'home.newsletter.freeShippingTitle' },
    { icon: 'ri-shield-check-line', text: 'home.newsletter.secureCheckoutTitle' },
    { icon: 'ri-arrow-go-back-line', text: 'home.newsletter.easyReturnsTitle' },
    { icon: 'ri-coupon-3-line', text: 'home.newsletter.exclusiveDiscountsTitle' },
  ];

  get hasInlineSearch(): boolean {
    return WITH_INLINE_SEARCH.includes(this.variant);
  }

  badge(count: number): string {
    return count > 99 ? '99+' : String(count);
  }

  changeLang(lang: string): void {
    if (lang === this.currentLang()) return;
    this.currentLang.set(lang);
    this.storageService.setItem('selectedLang', lang);
    this.translate.setFallbackLang(lang);
    // A full reload re-translates everything, including text built once on load.
    if (this.isBrowser) window.location.reload();
  }

  exitPreview(): void {
    this.siteTemplate.exitPreview();
  }

  refreshCartCount(): void {
    const userId = this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id;
    if (!this.isBrowser || !userId) {
      this.cartCount.set(0);
      return;
    }

    this.cartCountRequest?.unsubscribe();
    this.cartCountRequest = this.cartsService.getAll({ AppUserId: userId }).subscribe({
      next: (response: any) => {
        const rows = response?.data ?? response ?? [];
        this.cartCount.set(
          Array.isArray(rows) ? rows.reduce((sum: number, row: any) => sum + (Number(row.qty) || 0), 0) : 0,
        );
      },
      error: () => {},
    });
  }

  toggleMobile(): void {
    this.mobileOpen = !this.mobileOpen;
    if (this.mobileOpen) this.searchOpen = false;
  }

  closeMobile(): void {
    this.mobileOpen = false;
  }

  toggleSearch(): void {
    this.searchOpen = !this.searchOpen;
    this.showError = false;
    if (this.searchOpen) this.mobileOpen = false;
  }

  toggleCategories(): void {
    this.categoriesOpen = !this.categoriesOpen;
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.isBrowser && window.innerWidth >= 992) this.mobileOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.mobileOpen = false;
    this.categoriesOpen = false;
    this.searchOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.navbar')) {
      this.mobileOpen = false;
      this.categoriesOpen = false;
    }
    if (!target.closest('.navbarSearchAnchor')) this.suggestionsClosed = true;
  }

  logout(): void {
    // A customer opened by the admin's Login As User: end that session on the server first, so it is
    // recorded and the token stops working.
    if (this.impersonation.current()) {
      this.impersonation.exit().subscribe(() => this.finishLogout());
      return;
    }
    this.finishLogout();
  }

  private finishLogout(): void {
    this.loginStore.logout();
    BaseService.helperService.routeNavigate('login');
    if (this.isBrowser) setTimeout(() => window.location.reload(), 10);
  }

  onSearchInput(): void {
    this.suggestionsClosed = false;
    this.showError = false;
  }

  submitSearch(): void {
    const text = this.searchText.trim();
    if (text.length < 2) {
      this.showError = true;
      return;
    }
    this.showError = false;
    this.searchOpen = false;
    this.suggestionsClosed = true;
    this.router.navigate(['/product'], { queryParams: { q: text } });
  }

  /** Live matches shown under the search field (name, brand, category or SKU). */
  get searchResults(): Product[] {
    const text = this.searchText.trim().toLowerCase();
    if (text.length < 2) return [];
    const terms = text.split(/\s+/).filter(Boolean);
    const rows = (this.productStore.list.entities() || []) as Product[];
    return rows
      .filter((p: any) => {
        const haystack = [p.name, p.brandName, p.categoryName, p.sku].filter(Boolean).join(' ').toLowerCase();
        return terms.every((t) => haystack.includes(t));
      })
      .slice(0, 6);
  }

  get showSearchResults(): boolean {
    return this.searchText.trim().length >= 2 && !this.suggestionsClosed;
  }

  /** Price the customer pays: the sale price, else the regular price. */
  resultPrice(product: any): number | null {
    const sale = Number(product?.salePrice);
    const regular = Number(product?.regularPrice);
    if (sale > 0) return sale;
    return regular > 0 ? regular : null;
  }

  /** Closes the suggestions once their link has sent the customer to the product. */
  selectSearchResult(): void {
    this.searchText = '';
    this.showError = false;
    this.searchOpen = false;
  }
}
