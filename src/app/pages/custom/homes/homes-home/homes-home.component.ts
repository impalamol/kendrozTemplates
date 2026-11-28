import { DealRailComponent } from '../../../../components/deal-rail/deal-rail.component';
import { Component, ElementRef, inject, ViewChild, CUSTOM_ELEMENTS_SCHEMA, effect } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Home } from '../../../../core/model';
import { HomesService } from '../homes.service';
import { HelperService } from '../../../../shared/helperService';
import { HomesViewDialogComponent } from '../homes-view/homes-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { HomeStore } from '../homes.store';
import { BannersService } from '../../../../core/service/banners.service';
import { CommonModule } from '@angular/common';
import { OurClientsService } from '../../ourClients/ourClients.service';
import { BlogsService, ProductsService, TestimonialsService } from '../../../../core/service';
import { BaseService } from '../../../../sharedBase/baseService';
import { BannerStore } from '../../banners/banners.store';
import { OurClientStore } from '../../ourClients/ourClients.store';
import { TestimonialStore } from '../../../user/testimonials/testimonials.store';
import { BlogStore } from '../../blogs/blogs.store';
import { ProductStore } from '../../products/products.store';
import { CategoryStore } from '../../../user/categories/categories.store';
import { BrandStore } from '../../../user/brands/brands.store';
import { CollectionStore } from '../../../user/collections/collections.store';
import { Product } from '../../../../core/model';
import { VariantStore } from '../../../../variant.store';
import { AboutStore } from '../../abouts/abouts.store';
import { About } from '../../../../core/model';
import { HomeBannerComponent } from '../../../../components/home-banner/home-banner.component';
import { BannerButton, normalizeBannerLink, parseBannerButtons } from '../../../../shared/banner-buttons';
import { GridShowcaseComponent } from '../../../../components/grid-showcase/grid-showcase.component';
import { PromoBannerComponent } from '../../../../components/promo-banner/promo-banner.component';
import { FeatureSpotlightComponent } from '../../../../components/feature-spotlight/feature-spotlight.component';
import { BlogsSectionComponent } from '../../../../components/blogs-section/blogs-section.component';
import { HomeCollectionComponent } from '../../../../components/home-collection/home-collection.component';
import { HomeBrandsComponent } from '../../../../components/home-brands/home-brands.component';
import { HomeCollectionsComponent } from '../../../../components/home-collections/home-collections.component';
import { HomeAboutComponent } from '../../../../components/home-about/home-about.component';
import { BrandFeaturesComponent } from '../../../../components/brand-features/brand-features.component';
import { NewArrivalsComponent } from '../../../../components/new-arrivals/new-arrivals.component';
import { NewsletterSectionComponent } from '../../../../components/newsletter-section/newsletter-section.component';
import { ClientsSectionComponent } from '../../../../components/clients-section/clients-section.component';
import { TestimonialsSectionComponent } from '../../../../components/testimonials-section/testimonials-section.component';

// How many products each section shows.
const GRID_ITEMS = 4;
const SPOTLIGHT_SIDE_ITEMS = 2;
const NEW_ARRIVALS = 4;

@Component({
  selector: 'app-homes-home',
  standalone: true,
  imports: [
    SharedModule,
    CommonModule,
    HomeBannerComponent,
    DealRailComponent,
    GridShowcaseComponent,
    BlogsSectionComponent,
    HomeCollectionComponent,
    HomeBrandsComponent,
    HomeCollectionsComponent,
    PromoBannerComponent,
    HomeAboutComponent,
    FeatureSpotlightComponent,
    BrandFeaturesComponent,
    NewArrivalsComponent,
    NewsletterSectionComponent,
    ClientsSectionComponent,
    TestimonialsSectionComponent,
  ],
  templateUrl: './homes-home.component.html',  providers: [DialogService, ConfirmationService],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})

export class HomesHomeComponent extends HomeComponent<Home> {

  @ViewChild('scrollContainer', { static: false }) scrollContainer!: ElementRef;

  // HERO
  bannerList: any[] = [];
  current: number = 0;
  autoSlide: any;
  activeIndex = 0;

  // Our-Clients
  ourClientsList: any[] = [];

  // Testimonials
  activeTestimonial: any;
  testimonialData: any[] = [];
  testimonialList: any[] = [];
  readonly stars = [1, 2, 3, 4, 5];

  // Blogs
  blogsData: any[] = [];
  indicators: number[] = [];

  email: string = '';

  // Products
  productList: any[] = [];
  homepageProducts: any[] = [];
  isDragging = false;

  // Shop by category: only categories flagged "show on home"
  shopCategories: any[] = [];
  // Shop by brand: only brands flagged "show on home"
  shopBrands: any[] = [];
  // Shop by collection: only Collection entities flagged "show on home"
  shopCollectionSet: any[] = [];

  // What each home section shows, built from the banners, categories and products above.
  heroSlides: any[] = [];
  gridShowcase: any = null;
  collectionItems: any[] = [];
  brandItems: any[] = [];
  collectionsItems: any[] = [];
  promoCards: any[] = [];
  featureSpotlight: any = null;
  newArrivals: any[] = [];

  // Which look each section uses (1-4), from public/config/variant-config.json
  readonly variantStore = inject(VariantStore);

  readonly newsletterPerks: any[] = [
    { icon: 'ri-truck-line', title: 'home.newsletter.freeShippingTitle', text: 'home.newsletter.freeShippingText' },
    { icon: 'ri-shield-check-line', title: 'home.newsletter.secureCheckoutTitle', text: 'home.newsletter.secureCheckoutText' },
    { icon: 'ri-arrow-go-back-line', title: 'home.newsletter.easyReturnsTitle', text: 'home.newsletter.easyReturnsText' },
    { icon: 'ri-coupon-3-line', title: 'home.newsletter.exclusiveDiscountsTitle', text: 'home.newsletter.exclusiveDiscountsText' },
  ];

  readonly aboutParagraphs = [
    'home.about.paragraph1',
    'home.about.paragraph2',
  ];

  /** This vendor's real About record (About/Get) - null until it loads, so the i18n demo copy stands until then. */
  aboutRecord: About | null = null;

  typeName = 'home';
  htmlHeaderData: any = {};
  readonly store = inject(HomeStore);
  readonly bannerStore = inject(BannerStore);
  readonly ourClientStore = inject(OurClientStore);
  readonly testimonialStore = inject(TestimonialStore);
  readonly blogStore = inject(BlogStore);
  readonly productStore = inject(ProductStore);
  readonly categoryStore = inject(CategoryStore);
  readonly brandStore = inject(BrandStore);
  readonly collectionStore = inject(CollectionStore);
  readonly aboutStore = inject(AboutStore);
  private readonly translate = inject(TranslateService);
  constructor(public override dialogService: DialogService,
    public router: Router,
    public override confirmationService: ConfirmationService,
    public homesService: HomesService,
    public override helperService: HelperService,
    public override elementRef: ElementRef,
    public ourClientsService: OurClientsService,
    public testimonialsService: TestimonialsService,
    public blogsService: BlogsService,
    public productsService: ProductsService,

  ) {
    super(homesService, elementRef);
    this.setStore(this.store);
     effect(() => {
      this.bannerList = this.bannerStore.list.entities();
      this.ourClientsList = this.ourClientStore.list.entities();
      this.testimonialData = this.testimonialStore.list.entities().slice(0, 6);
      this.blogsData = this.blogStore.list.entities().slice(0, 6);
      this.productList = this.productStore.list.entities().filter(a => a.isParent);
      this.homepageProducts = this.productList;

      const categories = this.categoryStore.list.entities();
      this.shopCategories = categories.filter(c => c.isShowHome).slice(0, 6);

      const brands = this.brandStore.list.entities();
      this.shopBrands = brands.filter(b => b.isShowHome).slice(0, 6);

      const collectionSet = this.collectionStore.list.entities();
      this.shopCollectionSet = collectionSet.filter(c => c.isShowHome);

      this.buildSections();
    });
    effect(() => {
      this.aboutRecord = (this.aboutStore.list.entities() as About[] | undefined)
        ?.find((a) => a.isActive !== false) ?? null;
    });
    this.variantStore.load();
     this.bannerStore.loadList(null);
     this.ourClientStore.loadList(null);
     this.testimonialStore.loadList(null);
     this.blogStore.loadList(null);
     this.productStore.loadList(null);
     this.categoryStore.loadList({});
     this.brandStore.loadList({});
     this.collectionStore.loadList({});
    // Same call the /abouts page itself makes (About/Get, no vendorId filter) - the backend already
    // scopes it to this store from the request, same as Banner/Product/Category above.
    this.aboutStore.loadList({});
    this.currentRoute = 'homes';
  }

  // ---------- home sections: banners -> hero, categories -> collection, products -> the rest ----------

  private buildSections(): void {
    this.heroSlides = this.bannerList.map((banner) => {
      // The banner's own page link ("product/x" -> "/product/x"); the shop when it has none.
      const bannerLink = normalizeBannerLink(banner.url) || '/product';
      // The banner's buttons from ButtonText (a button without a URL opens the banner's link);
      // a banner without any keeps the default Shop Now / Contact Us pair.
      const buttons: BannerButton[] = parseBannerButtons(banner.buttonText, bannerLink);
      return {
        image: banner.image,
        eyebrow: banner.name,
        titleLine1: banner.subTitle,
        description: banner.shortDescription,
        buttons: buttons.length ? buttons : [
          { text: 'home.shopNow', link: bannerLink, external: /^https?:\/\//i.test(bannerLink), translate: true },
          { text: 'home.contactUs', link: '/contacts', external: false, translate: true },
        ],
      };
    });

    this.collectionItems = this.shopCategories.map((cat) => ({
      image: cat.icon,
      name: cat.name,
      link: ['/product/category', cat.slug || cat.id],
    }));

    this.brandItems = this.shopBrands.map((brand) => ({
      image: brand.icon,
      name: brand.name,
      link: ['/product/brand', brand.slug || brand.id],
    }));

    this.collectionsItems = this.shopCollectionSet.map((collection) => ({
      image: collection.icon,
      name: collection.name,
      link: ['/product/collection', collection.slug || collection.id],
    }));

    // Products marked "show on home" lead every product section (all products when none is marked).
    const flagged = this.homepageProducts.filter((p) => p.isShowHome);
    const featured: Product[] = flagged.length ? flagged : this.homepageProducts;

    const [gridFeature, ...gridRest] = featured;
    this.gridShowcase = gridFeature ? {
      title: 'home.gridShowcase.title',
      featureImage: gridFeature.image,
      featureAlt: gridFeature.name || '',
      featureLink: this.productLink(gridFeature),
      items: gridRest.slice(0, GRID_ITEMS).map((p) => this.productTile(p)),
      viewAllText: 'home.viewAll',
      viewAllLink: '/product',
    } : null;

    // Biggest discounts first: these are the offers.
    this.promoCards = [...this.homepageProducts]
      .sort((a, b) => this.discountOf(b) - this.discountOf(a))
      .slice(0, 2)
      .map((p, i) => this.promoCard(p, i % 2 === 0 ? 'peach' : 'blue'));

    // The spotlight continues after the grid's products, so the two sections do not repeat each other.
    const spotlight = featured.length > 1 + GRID_ITEMS ? featured.slice(1 + GRID_ITEMS) : featured;
    const [spotFeature, ...spotRest] = spotlight;
    this.featureSpotlight = spotFeature ? {
      title: 'home.featureSpotlight.title',
      viewAllText: 'home.viewAll',
      viewAllLink: '/product',
      leftItems: spotRest.slice(0, SPOTLIGHT_SIDE_ITEMS).map((p) => this.productTile(p)),
      featureImage: spotFeature.image,
      featureAlt: spotFeature.name || '',
      featureLink: this.productLink(spotFeature),
      rightItems: spotRest.slice(SPOTLIGHT_SIDE_ITEMS, SPOTLIGHT_SIDE_ITEMS * 2).map((p) => this.productTile(p)),
    } : null;

    // Newest first.
    this.newArrivals = [...this.homepageProducts]
      .sort((a, b) => new Date(b.createDate ?? 0).getTime() - new Date(a.createDate ?? 0).getTime() || (b.id ?? 0) - (a.id ?? 0))
      .slice(0, NEW_ARRIVALS);
  }

  private productLink(p: Product): any[] {
    return ['/product', p.slug];
  }

  /** Price the customer pays: the sale price, else the regular price. */
  private priceOf(p: Product): number | null {
    if (Number(p.salePrice) > 0) return Number(p.salePrice);
    return Number(p.regularPrice) > 0 ? Number(p.regularPrice) : null;
  }

  /** Whole-number % off when the sale price is below the regular price, else 0. */
  private discountOf(p: Product): number {
    const sale = Number(p.salePrice);
    const regular = Number(p.regularPrice);
    return sale > 0 && regular > sale ? Math.round(((regular - sale) / regular) * 100) : 0;
  }

  private productTile(p: Product) {
    const discount = this.discountOf(p);
    return {
      image: p.image,
      name: p.name || '',
      price: this.priceOf(p),
      badge: discount ? this.translate.instant('home.promo.offSuffix', { discount }) : undefined,
      link: this.productLink(p),
    };
  }

  private promoCard(p: Product, theme: 'peach' | 'blue'): any {
    const discount = this.discountOf(p);
    return {
      theme,
      eyebrow: p.categoryName || this.translate.instant('home.promo.specialOffer'),
      title: p.name || '',
      text: p.brandName
        ? this.translate.instant('home.promo.orderTodayWithBrand', { brand: p.brandName })
        : this.translate.instant('home.promo.orderToday'),
      offerName: discount ? this.translate.instant('home.promo.offSuffix', { discount }) : this.translate.instant('home.promo.bestPrice'),
      priceNow: this.priceOf(p),
      priceOld: discount ? Number(p.regularPrice) : null,
      image: p.image,
      imageAlt: p.name || '',
      link: this.productLink(p),
    };
  }

  getComponentForDialog(type: string) {
    // return type === 'pop_view' ? HomesViewDialogComponent : HomesEditDialogComponent;
    return HomesViewDialogComponent;
  }
  getDialogHeaderText(item: Home, type: string) {
    let headerText = '';
    switch (type) {
      case 'pop_edit':
        headerText = 'Edit AppHome';
        break;
      case 'pop_add':
        headerText = 'Add new AppHome';
        break;
      case 'pop_view':
        headerText = 'View AppHome';
        break;
    }
    return headerText;
  }

  override  prepareDynamicHtmlData() {
    this.htmlHeaderData = {
      total: this.listHomeCommonData.summaryData[0].total,
      avgNo: this.listHomeCommonData.summaryData[0].avgNo,
      maxNo: this.listHomeCommonData.summaryData[0].maxNo,
      minNo: this.listHomeCommonData.summaryData[0].minNo,
    }
    console.log('this.listHomeCommonData', this.listHomeCommonData);
  }
  goto(url: any) {
    if (this.isDragging) return;
    BaseService.helperService.routeNavigate(url);
  }
  onSwiperTap(listKey: any, e: any) {
    const swiper = e?.target?.swiper;
    const idx = swiper?.clickedIndex;

    if (idx == null || idx < 0) return;

    const listMap: Record<string, any[]> = {
      product: this.homepageProducts,
      blogs: this.blogsData,
    };

    const arr = listMap[listKey] ?? [];
    const item = arr[idx];

    if (!item?.slug) return;

    this.goto(listKey + '/' + item.slug);
  }


  // override ngOnInit() {


  //   this.bannersService.getAll({}).subscribe((response) => {
  //     console.log(response,);
  //     this.bannerList = response;
  //     console.log(this.bannerList);
  //   });

  //   this.ourClientsService.getAll({}).subscribe((response: any[]) => {
  //     console.log(response, 'ourClients');
  //     this.ourClientsList = response;
  //   });

  //   this.testimonialsService.getAll({}).subscribe((response) => {
  //     console.log(response);
  //     this.testimonialData = response;
  //   });

  //   this.blogsService.getAll({}).subscribe((response) => {
  //     console.log(response, 'blogs');
  //     this.blogsData = response;
  //   });

  //   this.productsService.getAll({}).subscribe((response) => {
  //     this.productList = response;
  //     this.homepageProducts = this.productList.filter(a => a.isParent);
  //   });

  // }

  startAutoSlide() {
    this.autoSlide = setInterval(() => {
      this.nextSlide();
    }, 4500);
  }

  nextSlide() {
    this.current = (this.current + 1) % this.bannerList.length;
    this.activeIndex = (this.activeIndex + 1) % this.testimonialData.length;
  }

  prevSlide() {
    this.current =
      (this.current - 1 + this.bannerList.length) % this.bannerList.length;
    this.activeIndex = (this.activeIndex - 1 + this.testimonialData.length) %
      this.testimonialData.length;
  }

  goTo(index: number) {
    this.activeIndex = index;
  }

  // Blogs

  override ngAfterViewInit(): void {
    setTimeout(() => this.calculateIndicators(), 100);
  }



  scrollLeft() {
    this.scrollContainer.nativeElement.scrollBy({ left: -350, behavior: 'smooth' });
    this.updateActiveIndex();
  }

  scrollRight() {
    this.scrollContainer.nativeElement.scrollBy({ left: 350, behavior: 'smooth' });
    this.updateActiveIndex();
  }

  updateActiveIndex() {
    const container = this.scrollContainer.nativeElement;
    const scrollLeft = container.scrollLeft;
    const cardWidth = 340 + 32;
    this.activeIndex = Math.round(scrollLeft / cardWidth);
  }

  calculateIndicators() {
    // The page has no #scrollContainer (blog strip) at present; nothing to measure.
    if (!this.scrollContainer) return;
    const container = this.scrollContainer.nativeElement;
    const totalCards = this.blogsData.length;
    const cardWidth = 340 + 32;
    const visibleCards = Math.floor(container.offsetWidth / cardWidth);
    const scrollSteps = totalCards - visibleCards;

    this.indicators = Array(scrollSteps + 1).fill(0);
  }

  handleSubmit(event: Event) {
    event.preventDefault();
    console.log('Email submitted:', this.email);
  }


}

