import { Component, OnDestroy, OnInit, inject, CUSTOM_ELEMENTS_SCHEMA, effect, signal, ViewChild, ElementRef, HostListener } from '@angular/core';
import { DOCUMENT, PlatformLocation } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { ShowMultiImgPipe } from '../../../../shared/pipes/show-imgMulti.pipe';
import { StockInfo, stockOf } from '../../../../core/stock';
import { isVideoUrl } from '../../../../shared/pipes/media-type';
import { ShareProductComponent } from '../../../../components/share-product/share-product.component';
import { ShareData, absoluteMediaUrl, plainTextSummary, shareText } from '../../../../components/share-product/share-links';
import { Product, OurVideo, ProductFaq } from '../../../../core/model';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductsService } from '../products.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService } from 'primeng/api';
import { ProductStore } from '../products.store';
import { ProductFaqStore } from '../../../user/productFaqs/productFaqs.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
import { AddCartComponent } from '../../../../components/addcart/addcart.component';
import { WishlistButtonComponent } from '../../../../components/wishlist-button/wishlist-button.component';
import { VideoCardComponent } from '../../../../components/video-card/video-card.component';
import { ProductReviewsComponent } from '../../../../components/product-reviews/product-reviews.component';
import { ProductGalleryComponent } from '../../../../components/product-gallery/product-gallery.component';
import { PageBreadcrumbComponent } from '../../../../components/page-breadcrumb/page-breadcrumb.component';
import { DeliveryCostCheckComponent } from '../../../../components/delivery-cost-check/delivery-cost-check.component';
import { VariantStore } from '../../../../variant.store';
import { VariantConfigService } from '../../../../variant-config.service';

export class ProductsBaseViewComponent extends BaseViewComponent<Product> {
  override navigatePath = 'products';

  override stepsData = ['products.form_detail.fields.Step1'];
  readonly store = inject(ProductStore);
  productList: any[] = [];
  constructor(
    public productsService: ProductsService,
  ) {
    super(productsService);
    effect(() => {
      this.productList = this.store.list?.entities();
    });

    this.setStore(this.store);
    this.store.loadList({});
  }

  createForm(id: string, isDialog: boolean = false) {
    this.viewId = id;
    this.isDialog = isDialog;

    if (id) {
      this.getData(id);
    }

  }

  override edit() {
    BaseService.helperService.routeNavigate(this.navigatePath + '/edit/' + this.item.id);
  }
}

@Component({
  selector: 'app-products-view',
  templateUrl: './products-view.component.html',
  providers: [ConfirmationService, ShowMultiImgPipe],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [SharedModule, RouterModule, AddCartComponent, WishlistButtonComponent, VideoCardComponent, ProductReviewsComponent, ShareProductComponent, ProductGalleryComponent, PageBreadcrumbComponent, DeliveryCostCheckComponent]
})
export class ProductsViewComponent extends ProductsBaseViewComponent implements OnInit, OnDestroy {
  // Features/product-group data has no backing entity in BaseApi yet, so these
  // stay empty (the template guards on `.length`) until that API exists.
  variantProducts: any[] = [];
  activeVariant: any = null;
  featureBenefits: any[] = [];
  specificationList: any[] = [];

  readonly productFaqStore = inject(ProductFaqStore);

  otherProductsList: any[] = [];
  relatedProductData: any[] = [];

  // Variant matrix, built from ProductController.GetProductVariableMapperData.
  // Attribute names (Colour, Size, ...) are whatever the product's own
  // variableLabel/variableValue pairs define — not a fixed set.
  hasVariantMatrix = false;
  variantAttributes: { label: string; values: string[] }[] = [];
  selectedAttributes: Record<string, string> = {};
  private variantOptions: { id: any; slug: string; sku: string; attributes: Record<string, string> }[] = [];
  // Attributes the user just clicked, to be honored once the matching variant's
  // page finishes loading - sku round-tripping through the reload can silently
  // fail to resolve, so we don't rely on it alone to re-derive the selection.
  private pendingSelection: Record<string, string> | null = null;

  /**
   * A variant (colour / size ...) is being switched to: the page stays where it is, blurred, until the variant's
   * product has loaded - no jump to the top, no blank page.
   */
  readonly switchingVariant = signal(false);
  /** What scrolls the page to the top (the breadcrumb's scrollTrigger): changes on opening another product only. */
  scrollKey: string | null = null;

  /** "Home / Products / <Category> / <Product name>" - the category link is skipped when the product has none. */
  get breadcrumbLinks() {
    const links: { label: string; link?: string }[] = [
      { label: this.translate.instant('navbar.products'), link: '/product' },
    ];
    if (this.item.categoryName) {
      links.push({ label: this.item.categoryName, link: '/product/category/' + this.item.categoryId });
    }
    links.push({ label: this.item.name || this.translate.instant('products.view.productFallback') });
    return links;
  }

  switchTab: 'description' | 'videos' = 'description';
  showHelpMenu = false;

  private loadedForId: any = null;

  private readonly showMultiImgPipe = inject(ShowMultiImgPipe);
  private readonly document = inject(DOCUMENT);
  private readonly platformLocation = inject(PlatformLocation);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  // Which product-gallery layout to show (variant-config.json products.productGallery)
  readonly variantStore = inject(VariantStore);
  private readonly translate = inject(TranslateService);
  private readonly variantConfig = inject(VariantConfigService);
  // The store's own name from its web template, used in page titles and share text;
  // without one, "Kendroz" stands (the app shell's default title is the same).
  private get siteName(): string {
    return this.variantConfig.vendorName() || 'Kendroz';
  }

  /** This vendor's support number from its web template (VendorConfiguration/GetByDomain); a fixed fallback until that loads. */
  get contactMobile(): string {
    return this.variantConfig.vendor()?.mobile || '+91 22655 68555';
  }

  get contactMobileHref(): string {
    const digits = this.contactMobile.replace(/\D/g, '');
    // A plain 10-digit vendor mobile has no country code yet; the fallback number already includes one.
    return 'tel:+' + (digits.length === 10 ? '91' + digits : digits);
  }

  /** Out of stock / Only N left / In stock for this product (same source as the Add to Cart widget below). */
  get stock(): StockInfo {
    return stockOf(this.item);
  }

  constructor(private route: ActivatedRoute,
    private router: Router,
    public override productsService: ProductsService,
  ) {
    super(productsService);
    this.variantStore.load();
    this.productFaqStore.loadList({});

    // Loading the variant failed: show the page again (it still shows the previous variant).
    effect(() => {
      if (this.store.item.dataStatus() === 'error') this.switchingVariant.set(false);
    });

    effect(() => {
      if (this.store.item.dataStatus() === 'loaded' && this.item?.id && this.item.id !== this.loadedForId) {
        this.loadedForId = this.item.id;
        this.switchingVariant.set(false);

        // Canonicalize the URL to the slug (e.g. /product/1 -> /product/oppo)
        // without adding a new history entry.
        if (this.item.slug && this.viewId !== this.item.slug) {
          this.viewId = this.item.slug;
          this.router.navigate(['/product', this.item.slug], { replaceUrl: true });
        }

        // A variant switch loads a new product: its own pictures, and no viewer left open.
        this.media = this.item.image ? this.showMultiImgPipe.transform(this.item.image) : [];
        this.closeViewer();
        this.applyShareAndSeo();
        this.switchTab = 'description';
        this.loadRelatedProducts();
        this.loadVariantMatrix();
      }
    });

    // Kept apart from the product-load effect above: on a page refresh the product usually loads before
    // the product list, so this has to re-run once the list arrives.
    effect(() => {
      const list = this.store.list.entities() ?? [];
      const current = this.store.item.value();
      this.otherProductsList = list.filter((p: any) => p.id != current?.id && p.isParent);
    });
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const idText = params.get('id');
      if (idText) {
        // Another product: back to the top. Not for a variant switch, nor for the URL being rewritten to this
        // product's slug (/product/1 -> /product/oppo).
        const sameProduct = idText === this.item?.slug || idText === String(this.item?.id ?? '');
        if (!this.switchingVariant() && !sameProduct) this.scrollKey = idText;
        this.viewId = idText;
      }
      this.createForm(this.viewId);
      this.bindSteps();
    });
  }

  /** This product's own FAQs - productFaqId is a comma-separated list of ProductFaq ids (set via the
   * admin's multi-select), resolved against the vendor's full FAQ library loaded below. */
  get faqsList(): ProductFaq[] {
    const ids = (this.item?.productFaqId || '')
      .split(',')
      .map((id: string) => id.trim())
      .filter(Boolean);
    if (!ids.length) return [];
    const idSet = new Set(ids);
    return (this.productFaqStore.list.entities() as ProductFaq[]).filter((faq) => idSet.has(String(faq.id)));
  }

  get productVideos(): OurVideo[] {
    return (this.item?.videos || '')
      .split(',')
      .map(v => v.trim())
      .filter(Boolean)
      .map(videoLink => ({ videoLink }));
  }

  get commentList(): string[] {
    return (this.item?.comment || '')
      .split(',')
      .map(c => c.trim())
      .filter(Boolean);
  }

  get productInfoLayout(): number {
    const n = Number(this.variantStore.productInfo());
    return Number.isInteger(n) && n >= 1 && n <= 6 ? n : 1;
  }

  setActiveVariant(variant: any) {
    this.activeVariant = variant;
    this.featureBenefits = variant?.featureBenifit ? JSON.parse(variant.featureBenifit) : [];
    this.specificationList = variant?.specifiaction ? JSON.parse(variant.specifiaction) : [];
  }

  loadRelatedProducts() {
    this.relatedProductData = [];
    if (!this.item?.relatedProduct) return;

    this.productsService.getProductRelatedDataById(this.item.relatedProduct, '').subscribe((data: any) => {
   
      this.relatedProductData = this.extractFirstArray(data);
    });
  }

  loadVariantMatrix() {
    this.applyVariantMatrix(null);
    if (!this.item?.sku) return;

    const condition = { Sku: this.item.parentSku || this.item.sku };
    this.productsService.getProductVariableMapperData(condition).subscribe((res: any) => {
      const rows = Array.isArray(res) ? res : (res ? [res] : []);
      this.applyVariantMatrix(rows[0] ?? null);
    });
  }

  private applyVariantMatrix(row: any) {
    this.variantOptions = [];
    this.variantAttributes = [];
    this.selectedAttributes = {};
    this.hasVariantMatrix = false;
    if (!row) return;

    let siblings: any[] = [];
    const variableProductListJson = this.getField(row, 'variableProductListJson');
    try {
      siblings = variableProductListJson ? JSON.parse(variableProductListJson) : [];
    } catch {
      siblings = [];
    }
    if (!siblings.length && this.getField(row, 'variableLabel')) {
      siblings = [row];
    }
    if (!siblings.length) return;

    const attrMap = new Map<string, string[]>();
    this.variantOptions = siblings.map((v: any) => {
      const labels = String(this.getField(v, 'variableLabel') || '').split(':').map(s => s.trim()).filter(Boolean);
      const values = String(this.getField(v, 'variableValue') || '').split(':').map(s => s.trim());
      const attributes: Record<string, string> = {};
      labels.forEach((label, i) => {
        const value = values[i];
        if (!value) return;
        attributes[label] = value;
        const existing = attrMap.get(label) || [];
        if (!existing.includes(value)) attrMap.set(label, [...existing, value]);
        else attrMap.set(label, existing);
      });
      return {
        id: this.getField(v, 'id'),
        slug: this.getField(v, 'slug'),
        sku: this.getField(v, 'sku'),
        attributes
      };
    });

    // Colour anchors the cascade (always freely selectable; everything else
    // filters off it) regardless of where it falls in the raw variableLabel
    // string - relying on that string's token order left Colour subject to
    // the same prefix-filtering as its dependents whenever a product listed
    // its attributes in some other order, silently blocking valid clicks.
    this.variantAttributes = Array.from(attrMap.entries())
      .map(([label, values]) => ({ label, values }))
      .sort((a, b) => Number(this.isColorAttribute(b.label)) - Number(this.isColorAttribute(a.label)));
    this.hasVariantMatrix = this.variantAttributes.length > 0;

    const pending = this.pendingSelection;
    this.pendingSelection = null;
    const current =
      (pending && this.variantOptions.find(o => Object.keys(pending).every(l => o.attributes[l] === pending[l]))) ??
      this.variantOptions.find(o => o.sku === this.item.sku || o.id === this.item.id) ??
      this.variantOptions[0];
    this.selectedAttributes = current ? { ...current.attributes } : {};
  }

  isAttributeSelected(label: string, value: string): boolean {
    return this.selectedAttributes[label] === value;
  }

  isColorAttribute(label: string): boolean {
    return /colou?r/i.test(label);
  }

  // Display-only hint for greying out an option: does *some* variant have
  // `label` = `value` while agreeing with `selectedAttributes` on every
  // attribute earlier in the chain (Colour, then Size, then Storage, in
  // whatever order they're currently displayed - Colour is always first).
  // Only *earlier* attributes constrain this one: Storage depends on Size,
  // never the other way around, so a currently-picked Storage must never be
  // allowed to grey out a Size that's otherwise perfectly valid.
  isAttributeAvailable(label: string, value: string): boolean {
    const idx = this.variantAttributes.findIndex(a => a.label === label);
    return this.variantOptions.some(o => {
      if (o.attributes[label] !== value) return false;
      for (let j = 0; j < idx; j++) {
        const priorLabel = this.variantAttributes[j].label;
        if (this.selectedAttributes[priorLabel] != null && o.attributes[priorLabel] !== this.selectedAttributes[priorLabel]) return false;
      }
      return true;
    });
  }

  isOptionDisabled(label: string, value: string): boolean {
    return !this.isAttributeAvailable(label, value);
  }

  selectAttribute(label: string, value: string) {
    // Never gate the click on an availability check - every value rendered
    // came from an actual variant, so there's always at least one candidate.
    // Blocking clicks based on a computed "is this still valid" heuristic is
    // exactly the kind of thing that can silently swallow a legitimate click
    // the moment that heuristic disagrees with the real data in an edge case.
    const candidates = this.variantOptions.filter(o => o.attributes[label] === value);
    if (!candidates.length) return;

    const previous = this.selectedAttributes;
    let best = candidates[0];
    let bestScore = -1;
    for (const o of candidates) {
      let score = 0;
      for (const attr of this.variantAttributes) {
        if (attr.label === label) continue;
        if (previous[attr.label] != null && o.attributes[attr.label] === previous[attr.label]) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        best = o;
      }
    }

    this.selectedAttributes = { ...best.attributes };

    const isSameProduct = best.sku != null ? best.sku === this.item.sku : best.id === this.item.id;
    if (best.id != null && !isSameProduct) {
      this.pendingSelection = { ...best.attributes };
      this.switchingVariant.set(true);
      this.router.navigate(['/product', this.variantUrlKey(best)]);
    }
  }

  /**
   * The variant's URL part: its slug, so the address bar shows /product/iphone-15-ip15-030 at once. Variants that
   * come from ProductVariableMapper have none in the mapper data: their slug is taken from the store's product
   * list (already loaded). The id only when the product is not in that list.
   */
  private variantUrlKey(option: { id: any; slug?: string | null }): string {
    if (option.slug) return option.slug;
    const listed = (this.store.list.entities() ?? []).find((p: any) => String(p.id) === String(option.id));
    return listed?.slug || String(option.id);
  }

  private getField(row: any, name: string): any {
    if (!row) return undefined;
    const pascal = name.charAt(0).toUpperCase() + name.slice(1);
    return row[name] ?? row[pascal];
  }

  private extractFirstArray(data: any): any[] {
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
      const arr = Object.values(data).find((v: any) => Array.isArray(v));
      if (Array.isArray(arr)) return arr as any[];
    }
    return [];
  }

  getTextBeforeColon(text: string): string {
    const colonIndex = text.indexOf(':');
    return colonIndex !== -1 ? text.slice(0, colonIndex) : text;
  }

  getTextAfterColon(text: string): string {
    const colonIndex = text.indexOf(':');
    return colonIndex !== -1 ? text.slice(colonIndex + 1) : '';
  }

  hasColon(text: string): boolean {
    return text.indexOf(':') !== -1;
  }

  // ---------- gallery: every picture/video in a 2-column grid, opened full screen on click ----------

  readonly isVideo = isVideoUrl;

  // Every gallery entry: pictures and videos, in the order Product.image lists them
  // (refreshed when a product loads). No image at all = the initial-letter tile.
  media: string[] = [];

  viewerOpen = false;
  viewerIndex = 0;
  viewerZoomed = false;
  zoomOrigin = '50% 50%';
  private swipeStartX: number | null = null;

  @ViewChild('viewerClose') viewerCloseRef?: ElementRef<HTMLButtonElement>;

  get viewerItem(): string {
    return this.media[this.viewerIndex] || '';
  }

  thumbAriaLabel(src: string, idx: number): string {
    const type = this.translate.instant(this.isVideo(src) ? 'products.view.mediaTypeVideo' : 'products.view.mediaTypeImage');
    return this.translate.instant('products.view.showMediaThumb', { type, index: idx + 1 });
  }

  openViewer(index: number): void {
    if (!this.media.length) return;
    this.viewerIndex = index;
    this.viewerZoomed = false;
    this.viewerOpen = true;
    this.lockPageScroll(true);
    // Focus the close button so Esc/Tab start inside the viewer.
    setTimeout(() => this.viewerCloseRef?.nativeElement.focus());
  }

  closeViewer(): void {
    if (!this.viewerOpen) return;
    this.viewerOpen = false;
    this.viewerZoomed = false;
    this.lockPageScroll(false);
  }

  showInViewer(index: number): void {
    const count = this.media.length;
    if (!count) return;
    this.viewerIndex = (index + count) % count;
    this.viewerZoomed = false;
  }

  // Click a picture to zoom in where you clicked; move the mouse to look around; click again to zoom out.
  toggleZoom(event: MouseEvent): void {
    if (isVideoUrl(this.viewerItem)) return;
    this.viewerZoomed = !this.viewerZoomed;
    this.moveZoom(event);
  }

  moveZoom(event: MouseEvent): void {
    if (!this.viewerZoomed) return;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (!box.width || !box.height) return;
    const x = Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100));
    const y = Math.min(100, Math.max(0, ((event.clientY - box.top) / box.height) * 100));
    this.zoomOrigin = `${x}% ${y}%`;
  }

  // Swipe left/right on touch screens (ignored while zoomed, where dragging looks around).
  swipeStart(event: TouchEvent): void {
    this.swipeStartX = this.viewerZoomed ? null : event.touches[0]?.clientX ?? null;
  }

  swipeEnd(event: TouchEvent): void {
    if (this.swipeStartX === null) return;
    const dx = (event.changedTouches[0]?.clientX ?? this.swipeStartX) - this.swipeStartX;
    this.swipeStartX = null;
    if (Math.abs(dx) > 50) this.showInViewer(this.viewerIndex + (dx < 0 ? 1 : -1));
  }

  @HostListener('document:keydown', ['$event'])
  onViewerKey(event: KeyboardEvent): void {
    if (!this.viewerOpen) return;
    if (event.key === 'Escape') this.closeViewer();
    else if (event.key === 'ArrowRight') this.showInViewer(this.viewerIndex + 1);
    else if (event.key === 'ArrowLeft') this.showInViewer(this.viewerIndex - 1);
  }

  private lockPageScroll(lock: boolean): void {
    const body = this.document?.body;
    if (body) body.style.overflow = lock ? 'hidden' : '';
  }

  // ---------- sharing + link previews ----------

  shareData: ShareData | null = null;
  private seoBackup: Record<string, string | null> | null = null;

  // Tags a shared link's preview card (WhatsApp, Facebook, X...) is built from.
  private static readonly PREVIEW_TAGS = [
    'name="description"', 'property="og:title"', 'property="og:description"', 'property="og:type"',
    'property="og:url"', 'property="og:image"', 'name="twitter:card"', 'name="twitter:title"',
    'name="twitter:description"', 'name="twitter:image"',
  ];

  private applyShareAndSeo(): void {
    const name = this.item.name || this.translate.instant('products.view.productFallback');
    const { protocol, hostname, port } = this.platformLocation;
    const url = `${protocol}//${hostname}${port ? ':' + port : ''}/product/${encodeURIComponent(this.item.slug || String(this.item.id))}`;
    const picture = this.media.find(m => !isVideoUrl(m));
    const image = picture ? absoluteMediaUrl(picture) : undefined;
    const text = shareText(name, this.siteName, this.item.salePrice || this.item.regularPrice);
    this.shareData = { url, title: name, text, image };

    // Keep what the app shell set (from the admin SEO table), to put back when leaving the page.
    if (!this.seoBackup) {
      this.seoBackup = { title: this.titleService.getTitle() };
      for (const selector of ProductsViewComponent.PREVIEW_TAGS) {
        this.seoBackup[selector] = this.metaService.getTag(selector)?.content ?? null;
      }
    }

    const description = plainTextSummary(this.item.specifications) || text;
    this.titleService.setTitle(`${name} | ${this.siteName}`);
    this.setTag('name', 'description', description);
    this.setTag('property', 'og:title', name);
    this.setTag('property', 'og:description', description);
    this.setTag('property', 'og:type', 'product');
    this.setTag('property', 'og:url', url);
    this.setTag('property', 'og:image', image ?? '');
    this.setTag('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
    this.setTag('name', 'twitter:title', name);
    this.setTag('name', 'twitter:description', description);
    this.setTag('name', 'twitter:image', image ?? '');
    this.setCanonical(url);
  }

  private setTag(attr: 'name' | 'property', key: string, content: string): void {
    this.metaService.updateTag({ [attr]: key, content });
  }

  private setCanonical(url: string): void {
    const head = this.document.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  // Leaving the product page: the next page must not keep this product's title and preview tags.
  private restoreSeo(): void {
    if (!this.seoBackup) return;
    this.document.head.querySelector('link[rel="canonical"]')?.remove();
    this.titleService.setTitle(this.seoBackup['title'] || this.siteName);
    for (const selector of ProductsViewComponent.PREVIEW_TAGS) {
      const previous = this.seoBackup[selector];
      if (previous === null) this.metaService.removeTag(selector);
      else {
        const [attr, key] = selector.replace(/"/g, '').split('=');
        this.setTag(attr as 'name' | 'property', key, previous);
      }
    }
    this.seoBackup = null;
  }

  ngOnDestroy(): void {
    this.lockPageScroll(false);
    this.restoreSeo();
  }

  /**
   * Section nav: scrolls to a section below the sticky header and section bar (a "#id" href would leave the
   * page because of <base href="/">).
   */
  scrollToSection(id: string): void {
    const target = this.document.getElementById(id);
    const view = this.document.defaultView;
    if (!target || !view) return;
    const offset = (this.document.querySelector('app-navbar header')?.getBoundingClientRect().height ?? 0) + 72;
    view.scrollTo({ top: target.getBoundingClientRect().top + view.scrollY - offset, behavior: 'smooth' });
  }
}
