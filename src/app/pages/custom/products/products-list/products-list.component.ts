import { Component, HostListener, inject, effect, ElementRef, DestroyRef } from '@angular/core';
import { DOCUMENT, PlatformLocation } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Brand, Category, Collection, Product } from '../../../../core/model';
import { ProductsService } from '../products.service';
import { ProductStore } from '../products.store';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { CategoryStore } from '../../../user/categories/categories.store';
import { BrandStore } from '../../../user/brands/brands.store';
import { CollectionStore } from '../../../user/collections/collections.store';
import { FilterOption, FilterOptionGroupComponent } from '../../../../components/filter-option-group/filter-option-group.component';
import { PriceRangeFilterComponent } from '../../../../components/price-range-filter/price-range-filter.component';
import { ShopToolbarComponent, ViewMode } from '../../../../components/shop-toolbar/shop-toolbar.component';
import { FilterChip, FilterChipsComponent } from '../../../../components/filter-chips/filter-chips.component';
import { ProductsCardComponent } from '../../../../components/products-card/products-card.component';
import { ListPagerComponent } from '../../../../components/list-pager/list-pager.component';
import { EmptyStateComponent } from '../../../../components/empty-state/empty-state.component';
import { PageBreadcrumbComponent } from '../../../../components/page-breadcrumb/page-breadcrumb.component';
import { VariantStore } from '../../../../variant.store';
import { VariantConfigService } from '../../../../variant-config.service';

type ProductSortOption = 'default' | 'priceLowHigh' | 'priceHighLow' | 'nameAsc';

// localStorage key for the chosen products-per-row (a per-browser convenience only)
const GRID_COLS_KEY = 'productListCols';
// localStorage key for grid or list view
const VIEW_MODE_KEY = 'productListView';
// Products per page (divides evenly into 2, 3 and 4 per row)
const PAGE_SIZE = 24;
// Long category / brand lists show this many, then "Show More"
const OPTIONS_SHOWN = 7;

const sameOption = (a: FilterOption, b: FilterOption) => a.value === b.value && a.label === b.label;

/** A category in the layout 1 filter bar. */
interface CategoryChip extends FilterOption {
  image?: string;
  count: number;
}

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [
    SharedModule,
    FilterOptionGroupComponent,
    PriceRangeFilterComponent,
    ShopToolbarComponent,
    FilterChipsComponent,
    ProductsCardComponent,
    ListPagerComponent,
    EmptyStateComponent,
    PageBreadcrumbComponent,
  ],
  templateUrl: './products-list.component.html',
  providers: [DialogService, ConfirmationService]
})

export class ProductsListComponent extends ListComponent<Product> {
  typeName = 'product';
  readonly store = inject(ProductStore);
  readonly categoryStore = inject(CategoryStore);
  readonly brandStore = inject(BrandStore);
  readonly collectionStore = inject(CollectionStore);
  // Product card look (variant-config.json "productCard")
  readonly variantStore = inject(VariantStore);

  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly doc = inject(DOCUMENT);
  private readonly platformLocation = inject(PlatformLocation);
  private readonly destroyRef = inject(DestroyRef);
  private readonly variantConfig = inject(VariantConfigService);
  // The store's own name from its web template; without one, "Kendroz" stands.
  private get siteName(): string {
    return this.variantConfig.vendorName() || 'Kendroz';
  }

  // /product/category/:slug - the slug (or numeric id) from the route, null on /product
  categorySlug: string | null = null;
  // Category the route points at, once the category list has loaded
  currentCategory: Category | undefined;
  // Old-style /product?category=<id> link, redirected to the path URL once categories are known
  private legacyCategoryId: number | null = null;
  // /product/brand/:slug - the slug (or numeric id) from the route, null when not on a brand page
  brandSlug: string | null = null;
  // Brand the route points at, once the brand list has loaded
  currentBrand: Brand | undefined;
  // Set on arrival at a brand page: tick that brand once it is known (only then, so an untick sticks)
  private tickPageBrand = false;
  // /product/collection/:slug - the slug (or numeric id) from the route, null when not on a collection page
  collectionSlug: string | null = null;
  // Collection the route points at, once the collection list has loaded
  currentCollection: Collection | undefined;
  // Title/description to put back when leaving the category/brand/collection page
  private seoBackup?: { title: string; description: string };

  // Categories ticked in the sidebar (any of them matches); empty = every category.
  // Ticking or unticking never changes the address: /product stays /product, and a category page reached
  // from a link (home tile, menu) keeps its /product/category/<slug> address, even with its category unticked.
  selectedCategoryIds: number[] = [];
  // Set on arrival at a category page: tick that category once it is known (only then, so an untick sticks)
  private tickPageCategory = false;
  // Old ?categories=<slug or id>,... link, turned into ticks on /product once the category list is loaded
  private categoryKeysFromUrl: string[] = [];
  // Brands ticked in the sidebar (any of them matches); empty = every brand
  selectedBrandIds: number[] = [];
  sortOption: ProductSortOption = 'default';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  // Phones: the filter sidebar opens as a drawer
  isFilterOpen = false;
  // Long lists opened with "+N more"
  showAll: Record<'category' | 'brand', boolean> = { category: false, brand: false };
  // Rating filter: "4★ & above" ... (several ticks = the lowest one)
  readonly ratingOptions = [4, 3, 2];
  readonly ratingFilterOptions: FilterOption[] = this.ratingOptions.map((stars) => ({ value: stars, label: this.translate.instant('products.ratingAndAbove', { stars }) }));
  selectedRatings: number[] = [];
  readonly optionsShown = OPTIONS_SHOWN;
  // Page of the results shown (1-based)
  currentPage = 1;
  // Products per row on wide screens (the 2 / 3 / 4 switch); remembered in this browser
  gridCols: 2 | 3 | 4 = 3;
  // Grid of cards or a list (picture beside the details); remembered in this browser
  override viewMode: ViewMode = 'grid';
  readonly gridColOptions: (2 | 3 | 4)[] = [2, 3, 4];

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    public override elementRef: ElementRef,
    public productsService: ProductsService,
  ) {
    super(productsService, elementRef);
    this.setStore(this.store);

    // /product/category/:slug (home "Shop by category" tiles, category dropdown),
    // /product/brand/:slug (brands page cards) and /product/collection/:slug (collections page
    // cards) - same :slug param, distinguished by the first segment.
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const slug = params.get('slug');
      const isCategoryPage = this.route.snapshot.url.some((seg) => seg.path === 'category');
      const isBrandPage = this.route.snapshot.url.some((seg) => seg.path === 'brand');
      const isCollectionPage = this.route.snapshot.url.some((seg) => seg.path === 'collection');

      // A link to a category page starts with only that category ticked
      if (isCategoryPage && slug) {
        this.selectedCategoryIds = [];
        this.tickPageCategory = true;
      }
      this.categorySlug = isCategoryPage ? slug : null;
      this.resolveCategory();

      // A link to a brand page starts with only that brand ticked
      if (isBrandPage && slug) {
        this.selectedBrandIds = [];
        this.tickPageBrand = true;
      }
      this.brandSlug = isBrandPage ? slug : null;
      this.resolveBrand();

      this.collectionSlug = isCollectionPage ? slug : null;
      this.resolveCollection();
    });

    // /product?q=<text> (header search); /product?category=<id> and /product?categories=a,b are old link formats
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const legacyId = Number(params.get('category'));
      this.legacyCategoryId = legacyId > 0 ? legacyId : null;
      this.query = params.get('q') ?? '';
      this.categoryKeysFromUrl = (params.get('categories') ?? '').split(',').map((k) => k.trim()).filter(Boolean);
      this.resolveCategory();
    });

    // The category list arrives asynchronously; resolve again when it does.
    effect(() => {
      this.categoryStore.list.entities();
      this.resolveCategory();
    });

    // The brand list arrives asynchronously; resolve again when it does.
    effect(() => {
      this.brandStore.list.entities();
      this.resolveBrand();
    });

    // The collection list arrives asynchronously; resolve again when it does.
    effect(() => {
      this.collectionStore.list.entities();
      this.resolveCollection();
    });

    this.destroyRef.onDestroy(() => this.restoreSeo());

    this.restoreGridCols();
    this.variantStore.load();

    this.searchKey = this.router.url + '_products_list';
    this.categoryStore.loadList({});
    this.brandStore.loadList({});
    this.collectionStore.loadList({});

    this.currentRoute = 'products';
  }

  /** Path segment for a category: its slug, or the id when it has none. */
  categoryPath(category: Category): (string | number)[] {
    return ['/product/category', category.slug || category.id!];
  }

  /** True once the categories have loaded and none matches /product/category/:slug. */
  get categoryNotFound(): boolean {
    return !!this.categorySlug && !this.currentCategory && this.categoryStore.list.dataStatus() === 'Loaded';
  }

  private resolveCategory(): void {
    const categories = this.categoryStore.list.entities();

    // Old /product?category=<id> link: move to the path URL (replaces the history entry)
    if (!this.categorySlug && this.legacyCategoryId != null) {
      const legacy = categories.find((c) => c.id === this.legacyCategoryId);
      if (legacy) {
        this.router.navigate(this.categoryPath(legacy), { replaceUrl: true });
      }
      return;
    }

    if (!this.categorySlug) {
      this.currentCategory = undefined;
      // Old /product?categories=a,b link: tick those (unknown keys are ignored) and drop them from the address
      if (this.categoryKeysFromUrl.length && categories.length) {
        this.selectedCategoryIds = this.categoryKeysFromUrl
          .map((key) => this.findCategory(categories, key)?.id)
          .filter((id): id is number => id != null);
        this.categoryKeysFromUrl = [];
        this.router.navigate([], {
          relativeTo: this.route, queryParams: { categories: null }, queryParamsHandling: 'merge', replaceUrl: true,
        });
      }
      return;
    }

    this.currentCategory = this.findCategory(categories, this.categorySlug);
    const id = this.currentCategory?.id;
    if (id != null && this.tickPageCategory) {
      this.tickPageCategory = false;
      this.selectedCategoryIds = [id];
    }
    if (this.currentCategory) {
      this.applySeo(this.currentCategory);
    }
  }

  private findCategory(categories: Category[], key: string): Category | undefined {
    const k = key.toLowerCase();
    return categories.find((c) => (c.slug || '').toLowerCase() === k || String(c.id) === k);
  }

  /** Path segment for a brand: its slug, or the id when it has none. */
  brandPath(brand: Brand): (string | number)[] {
    return ['/product/brand', brand.slug || brand.id!];
  }

  /** True once the brands have loaded and none matches /product/brand/:slug. */
  get brandNotFound(): boolean {
    return !!this.brandSlug && !this.currentBrand && this.brandStore.list.dataStatus() === 'Loaded';
  }

  private resolveBrand(): void {
    if (!this.brandSlug) {
      this.currentBrand = undefined;
      return;
    }
    const brands = this.brandStore.list.entities();
    this.currentBrand = this.findBrand(brands, this.brandSlug);
    const id = this.currentBrand?.id;
    if (id != null && this.tickPageBrand) {
      this.tickPageBrand = false;
      this.selectedBrandIds = [id];
    }
    if (this.currentBrand) {
      this.applySeo(this.currentBrand, '/product/brand');
    }
  }

  private findBrand(brands: Brand[], key: string): Brand | undefined {
    const k = key.toLowerCase();
    return brands.find((b) => (b.slug || '').toLowerCase() === k || String(b.id) === k);
  }

  /** Path segment for a collection: its slug, or the id when it has none. */
  collectionPath(collection: Collection): (string | number)[] {
    return ['/product/collection', collection.slug || collection.id!];
  }

  /** True once the collections have loaded and none matches /product/collection/:slug. */
  get collectionNotFound(): boolean {
    return !!this.collectionSlug && !this.currentCollection && this.collectionStore.list.dataStatus() === 'Loaded';
  }

  private resolveCollection(): void {
    if (!this.collectionSlug) {
      this.currentCollection = undefined;
      return;
    }
    const collections = this.collectionStore.list.entities();
    this.currentCollection = this.findCollection(collections, this.collectionSlug);
    if (this.currentCollection) {
      this.applySeo(this.currentCollection, '/product/collection');
    }
  }

  private findCollection(collections: Collection[], key: string): Collection | undefined {
    const k = key.toLowerCase();
    return collections.find((c) => (c.slug || '').toLowerCase() === k || String(c.id) === k);
  }

  isCategorySelected(id: number | undefined): boolean {
    return id != null && this.selectedCategoryIds.includes(id);
  }

  /** Tick / untick a category. Several can be ticked; the address never changes. */
  toggleCategory(id: number | undefined): void {
    if (id == null) return;
    this.selectedCategoryIds = this.isCategorySelected(id)
      ? this.selectedCategoryIds.filter((c) => c !== id)
      : [...this.selectedCategoryIds, id];
    this.firstPage();
  }

  resetCategories(): void {
    this.selectedCategoryIds = [];
    this.firstPage();
  }

  // Title, description and canonical URL for the category/brand page. An entry in the admin SEO
  // table for the same path (applied by the app shell) takes over if one exists.
  private applySeo(entity: Category | Brand | Collection, pathPrefix: '/product/category' | '/product/brand' | '/product/collection' = '/product/category'): void {
    const name = entity.name || this.translate.instant('products.productsFallback');
    if (!this.seoBackup) {
      this.seoBackup = {
        title: this.titleService.getTitle(),
        description: this.metaService.getTag('name="description"')?.content ?? '',
      };
    }
    this.titleService.setTitle(`${name} | ${this.siteName}`);
    this.metaService.updateTag({ name: 'description', content: this.translate.instant('products.seoDescription', { name, brand: this.siteName }) });
    this.setCanonical(`${pathPrefix}/${entity.slug || entity.id}`);
  }

  private setCanonical(path: string): void {
    const head = this.doc.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    const { protocol, hostname, port } = this.platformLocation;
    link.setAttribute('href', `${protocol}//${hostname}${port ? ':' + port : ''}${path}`);
  }

  private restoreSeo(): void {
    this.doc.head.querySelector('link[rel="canonical"]')?.remove();
    if (!this.seoBackup) return;
    this.titleService.setTitle(this.seoBackup.title);
    if (this.seoBackup.description) {
      this.metaService.updateTag({ name: 'description', content: this.seoBackup.description });
    }
  }

  /** Every product the list can show (active, parent), before any filter. */
  private get shopRows(): Product[] {
    return (this.filteredRows || []).filter((p: any) => p.isActive !== false );
  }

  private priceOf(p: Product): number {
    return p.salePrice ?? p.regularPrice ?? 0;
  }

  get displayProducts(): Product[] {
    // On /product/category/:slug, /product/brand/:slug or /product/collection/:slug, show nothing
    // until it's known, never every product
    if (this.categorySlug && !this.currentCategory) return [];
    if (this.brandSlug && !this.currentBrand) return [];
    if (this.collectionSlug && !this.currentCollection) return [];

    let rows = this.shopRows;

    if (this.selectedCategoryIds.length) {
      rows = rows.filter((p: any) => this.selectedCategoryIds.includes(Number(p.categoryId)));
    }
    if (this.selectedBrandIds.length) {
      rows = rows.filter((p: any) => this.selectedBrandIds.includes(p.brandId));
    }
    if (this.currentCollection?.id != null) {
      rows = rows.filter((p: any) => Number(p.collectionId) === this.currentCollection!.id);
    }
    if (this.minPrice != null) {
      rows = rows.filter((p) => this.priceOf(p) >= this.minPrice!);
    }
    if (this.maxPrice != null) {
      rows = rows.filter((p) => this.priceOf(p) <= this.maxPrice!);
    }
    if (this.minRating != null) {
      rows = rows.filter((p) => (Number(p.rating) || 0) >= this.minRating!);
    }

    rows = [...rows];
    switch (this.sortOption) {
      case 'priceLowHigh':
        rows.sort((a: any, b: any) => (a.salePrice ?? a.regularPrice ?? 0) - (b.salePrice ?? b.regularPrice ?? 0));
        break;
      case 'priceHighLow':
        rows.sort((a: any, b: any) => (b.salePrice ?? b.regularPrice ?? 0) - (a.salePrice ?? a.regularPrice ?? 0));
        break;
      case 'nameAsc':
        rows.sort((a: any, b: any) => (a.name || '').localeCompare(b.name || ''));
        break;
      default:
        rows.sort((a: any, b: any) => (b.id || 0) - (a.id || 0));
    }

    return rows;
  }

  get hasActiveFilters(): boolean {
    return !!(this.query || this.selectedCategoryIds.length || this.selectedBrandIds.length
      || this.minPrice != null || this.maxPrice != null || this.selectedRatings.length || this.sortOption !== 'default');
  }

  // ---------- search + pages ----------

  /** Every result after the filters and the search text, before paging. */
  get results(): Product[] {
    const terms: string[] = String(this.query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const rows = this.displayProducts;
    if (!terms.length) return rows;
    return rows.filter((p: any) => {
      // Name alone misses obvious, relevant matches - a brand, category or SKU search is just as valid.
      const haystack = [p.name, p.brandName, p.categoryName, p.sku].filter(Boolean).join(' ').toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }

  /** "Home / Products" - "Home / Products / <Category>" when on a category page. */
  get breadcrumbLinks() {
    const links: { label: string; link?: string }[] = [
      { label: this.translate.instant('navbar.home'), link: '/home' },
      { label: this.translate.instant('navbar.products'), link: this.categorySlug ? '/product' : undefined },
    ];
    if (this.categorySlug && this.currentCategory?.name) {
      links.push({ label: this.currentCategory.name });
    }
    return links;
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.results.length / PAGE_SIZE));
  }

  /** The page shown, kept inside the range when the results shrink. */
  get page(): number {
    return Math.min(Math.max(1, this.currentPage), this.pageCount);
  }

  get pageItems(): Product[] {
    const start = (this.page - 1) * PAGE_SIZE;
    return this.results.slice(start, start + PAGE_SIZE);
  }

  /** "Showing 1–24 of 60" */
  get showingFrom(): number {
    return this.results.length ? (this.page - 1) * PAGE_SIZE + 1 : 0;
  }

  get showingTo(): number {
    return Math.min(this.page * PAGE_SIZE, this.results.length);
  }

  goToPage(page: number): void {
    const next = Math.min(Math.max(1, page), this.pageCount);
    if (next === this.page) return;
    this.currentPage = next;
    // Back to the top of the page
    this.helperService.scrollToTop();
  }

  /** Any change of filters starts again from page 1. */
  private firstPage(): void {
    this.currentPage = 1;
  }

  onQueryChange(value: string): void {
    this.query = value;
    this.firstPage();
  }

  onSortChange(value: ProductSortOption): void {
    this.sortOption = value;
    this.firstPage();
  }

  // ---------- sidebar: category / brand checkbox lists; long lists show a few with "+N more" ----------

  get categoryOptions(): FilterOption[] {
    return this.stable('categories', this.toOptions(this.categoryStore.list.entities()), sameOption);
  }

  /** Layout 1 filter bar: each category with its picture and how many products it holds (empty ones left out). */
  get categoryChips(): CategoryChip[] {
    const counts = new Map<number, number>();
    for (const p of this.shopRows as any[]) {
      const id = Number(p.categoryId);
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    const chips = this.categoryStore.list
      .entities()
      .filter((c) => c.id != null && counts.has(c.id))
      .map((c) => ({ value: c.id!, label: c.name || '', image: c.icon, count: counts.get(c.id!)! }));
    return this.stable('categoryChips', chips, (a, b) => a.value === b.value && a.count === b.count && a.image === b.image);
  }

  get brandOptions(): FilterOption[] {
    return this.stable('brands', this.toOptions(this.brandStore.list.entities()), sameOption);
  }

  // Lists handed to child components are rebuilt on every check; keep the previous array while its
  // contents are the same, so the child inputs only change when something really changed.
  private readonly lastLists = new Map<string, unknown[]>();

  private stable<T>(key: string, next: T[], same: (a: T, b: T) => boolean = (a, b) => a === b): T[] {
    const prev = this.lastLists.get(key) as T[] | undefined;
    if (prev && prev.length === next.length && prev.every((item, i) => same(item, next[i]))) return prev;
    this.lastLists.set(key, next);
    return next;
  }

  private toOptions(list: { id?: number; name?: string }[]): FilterOption[] {
    return list.filter((item) => item.id != null).map((item) => ({ value: item.id!, label: item.name || '' }));
  }

  toggleShowAll(section: 'category' | 'brand'): void {
    this.showAll = { ...this.showAll, [section]: !this.showAll[section] };
  }

  // ---------- sidebar: rating ----------

  /** The lowest ticked rating: "3★ & above" and "4★ & above" together still mean 3 and above. */
  get minRating(): number | null {
    return this.selectedRatings.length ? Math.min(...this.selectedRatings) : null;
  }

  isRatingSelected(stars: number): boolean {
    return this.selectedRatings.includes(stars);
  }

  toggleRating(stars: number): void {
    this.selectedRatings = this.isRatingSelected(stars)
      ? this.selectedRatings.filter((r) => r !== stars)
      : [...this.selectedRatings, stars];
    this.firstPage();
  }

  resetRatings(): void {
    this.selectedRatings = [];
    this.firstPage();
  }

  // ---------- active-filter chips ----------

  /** One chip per active filter; its × removes just that filter. */
  get activeChips(): FilterChip[] {
    const chips: FilterChip[] = [];
    const categories = this.categoryStore.list.entities();
    for (const id of this.selectedCategoryIds) {
      const cat = categories.find((c) => Number(c.id) === id);
      if (cat) chips.push({ key: 'c' + id, label: cat.name || this.translate.instant('products.category'), remove: () => this.toggleCategory(id) });
    }
    const brands = this.brandStore.list.entities();
    for (const id of this.selectedBrandIds) {
      const brand = brands.find((b) => Number(b.id) === id);
      if (brand) chips.push({ key: 'b' + id, label: brand.name || this.translate.instant('products.brand'), remove: () => this.toggleBrand(id) });
    }
    for (const stars of [...this.selectedRatings].sort((a, b) => b - a)) {
      chips.push({ key: 'r' + stars, label: this.translate.instant('products.ratingAndAbove', { stars }), remove: () => this.toggleRating(stars) });
    }
    if (this.minPrice != null || this.maxPrice != null) {
      const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
      chips.push({ key: 'price', label: `${inr(this.priceFrom)} – ${inr(this.priceTo)}`, remove: () => this.resetPrice() });
    }
    const q = String(this.query || '').trim();
    if (q) chips.push({ key: 'q', label: `“${q}”`, remove: () => this.onQueryChange('') });
    return this.stable('chips', chips, (a, b) => a.key === b.key && a.label === b.label);
  }

  // ---------- sidebar: brands (several can be ticked) ----------

  isBrandSelected(id: number | undefined): boolean {
    return id != null && this.selectedBrandIds.includes(id);
  }

  toggleBrand(id: number | undefined): void {
    if (id == null) return;
    this.selectedBrandIds = this.isBrandSelected(id)
      ? this.selectedBrandIds.filter((b) => b !== id)
      : [...this.selectedBrandIds, id];
    this.firstPage();
  }

  resetBrands(): void {
    this.selectedBrandIds = [];
    this.firstPage();
  }

  // ---------- sidebar: price range ----------

  /** Slider range: 0 to the dearest product, rounded up to a round number. */
  get priceCeiling(): number {
    const max = Math.max(0, ...this.shopRows.map((p) => this.priceOf(p)));
    if (max <= 0) return 1000;
    const step = this.priceStep(max);
    return Math.ceil(max / step) * step;
  }

  get priceSliderStep(): number {
    return this.priceStep(this.priceCeiling);
  }

  // A step tied to the ceiling's own magnitude (e.g. 10,000 for a ~120,000 ceiling) makes the slider
  // unusable once a single expensive product pushes the ceiling up - most of the catalog then falls
  // inside a single step. Three orders of magnitude finer keeps the slider precise at the low end
  // (where most products are) while still giving a sensible number of stops at any catalog scale.
  private priceStep(max: number): number {
    const magnitude = Math.pow(10, Math.max(0, Math.floor(Math.log10(max)) - 3));
    return Math.max(1, magnitude);
  }

  get priceFrom(): number {
    return this.minPrice ?? 0;
  }

  get priceTo(): number {
    return this.maxPrice ?? this.priceCeiling;
  }

  // The two slider thumbs never cross; a thumb at its end means "no limit" on that side.
  onPriceFrom(value: number | string): void {
    const v = Math.min(Number(value), this.priceTo);
    this.minPrice = v <= 0 ? null : v;
    this.firstPage();
  }

  onPriceTo(value: number | string): void {
    const v = Math.max(Number(value), this.priceFrom);
    this.maxPrice = v >= this.priceCeiling ? null : v;
    this.firstPage();
  }

  resetPrice(): void {
    this.minPrice = null;
    this.maxPrice = null;
    this.firstPage();
  }

  // ---------- sidebar: sections, drawer, grid columns ----------

  setGridCols(cols: 2 | 3 | 4): void {
    this.gridCols = cols;
    try {
      this.doc.defaultView?.localStorage?.setItem(GRID_COLS_KEY, String(cols));
    } catch {
      /* storage blocked (private mode): the choice just is not remembered */
    }
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode = mode;
    try {
      this.doc.defaultView?.localStorage?.setItem(VIEW_MODE_KEY, mode);
    } catch {
      /* storage blocked (private mode): the choice just is not remembered */
    }
  }

  private restoreGridCols(): void {
    try {
      const storage = this.doc.defaultView?.localStorage;
      const saved = Number(storage?.getItem(GRID_COLS_KEY));
      if (saved === 2 || saved === 3 || saved === 4) this.gridCols = saved;
      if (storage?.getItem(VIEW_MODE_KEY) === 'list') this.viewMode = 'list';
    } catch {
      /* storage blocked: keep the default */
    }
  }

  clearFilters() {
    this.query = '';
    this.selectedCategoryIds = [];
    this.selectedBrandIds = [];
    this.minPrice = null;
    this.maxPrice = null;
    this.selectedRatings = [];
    this.sortOption = 'default';
    this.firstPage();
    // The page address stays; only a ?q= search is dropped from it
    if (this.route.snapshot.queryParamMap.has('q')) {
      this.router.navigate([], { relativeTo: this.route, queryParams: { q: null }, queryParamsHandling: 'merge' });
    }
  }

  toggleFilterPanel() {
    this.isFilterOpen = !this.isFilterOpen;
  }

  closeFilterPanel() {
    this.isFilterOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isFilterOpen = false;
  }

  // Required by the base list component; this page opens no dialogs
  getComponentForDialog(_type: string) { return null; }
  getDialogHeaderText(_item: Product, _type: string) { return ''; }
}
