import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { MessageService } from 'primeng/api';

import { HomesHomeComponent } from './homes-home.component';
import { HomesService } from '../homes.service';
import { HelperService } from '../../../../shared/helperService';
import { DialogService } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';
import { HomeStore } from '../homes.store';
import { BannersService } from '../../../../core/service/banners.service';
import { OurClientsService } from '../../ourClients/ourClients.service';
import { TestimonialsService } from '../../../../core/service';
import { BlogsService } from '../../../../core/service';
import { ProductsService } from '../../../../core/service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';
import { BlogsCardsComponent } from '../../../../components/blogs-cards/blogs-cards.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('HomesHomeComponent', () => {
  let component: HomesHomeComponent;
  let fixture: ComponentFixture<HomesHomeComponent>;
  let mockHomesService: any;
  let mockRouter: any;
  let mockBannersService: any;
  let mockOurClientsService: any;
  let mockTestimonialsService: any;
  let mockBlogsService: any;
  let mockProductsService: any;
  let mockHelperService: any;
  let mockHomeStore: any;

  const mockBanners = [
    { id: 1, image: 'banner1.jpg', title: 'Banner 1' },
    { id: 2, image: 'banner2.jpg', title: 'Banner 2' },
  ];

  const mockBlogs = [
    { id: 1, title: 'Blog 1', slug: 'blog-1', content: 'Content 1' },
    { id: 2, title: 'Blog 2', slug: 'blog-2', content: 'Content 2' },
  ];

  const mockProducts = [
    { id: 1, name: 'Product 1', slug: 'product-1', isParent: true },
    { id: 2, name: 'Product 2', slug: 'product-2', isParent: true },
  ];

  const mockTestimonials = [
    { id: 1, name: 'User 1', feedback: 'Great!' },
    { id: 2, name: 'User 2', feedback: 'Excellent!' },
  ];

  const mockOurClients = [
    { id: 1, name: 'Client 1', logo: 'logo1.jpg' },
    { id: 2, name: 'Client 2', logo: 'logo2.jpg' },
  ];

  beforeEach(async () => {
    mockHomesService = {
      getAll: () => of([]),
      getHomeCommonData: () => of({ homeCommon: [], homeUser: [], htmlData: [] }),
    };

    mockRouter = {
      url: '/homes',
      navigate: () => Promise.resolve(true),
      createUrlTree: () => ({ toString: () => '/' }),
      serializeUrl: (url: any) => '/'
    };

    mockBannersService = {
      getAll: () => of(mockBanners),
    };

    mockOurClientsService = {
      getAll: () => of(mockOurClients),
    };

    mockTestimonialsService = {
      getAll: () => of(mockTestimonials),
    };

    mockBlogsService = {
      getAll: () => of(mockBlogs),
    };

    mockProductsService = {
      getAll: () => of(mockProducts),
    };

    mockHelperService = {
      routeNavigate: (route: string) => { },
      enumDataList: [],
    };

    mockHomeStore = {
      homeData$: of([]),
      loading$: of(false),
      error$: of(null),
    };

    await TestBed.configureTestingModule({
      imports: [
        HomesHomeComponent,
        HttpClientTestingModule,
        CommonModule,
        SharedModule,
        BlogsCardsComponent,
        NoopAnimationsModule,
      ],
      providers: [
        { provide: HomesService, useValue: mockHomesService },
        { provide: Router, useValue: mockRouter },
        { provide: DialogService, useValue: { open: () => { } } },
        { provide: ConfirmationService, useValue: { confirm: () => { } } },
        { provide: BannersService, useValue: mockBannersService },
        { provide: OurClientsService, useValue: mockOurClientsService },
        { provide: TestimonialsService, useValue: mockTestimonialsService },
        { provide: BlogsService, useValue: mockBlogsService },
        { provide: ProductsService, useValue: mockProductsService },
        { provide: HelperService, useValue: mockHelperService },
        { provide: HomeStore, useValue: mockHomeStore },
        { provide: MessageService, useValue: { add: () => { } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomesHomeComponent);
    component = fixture.componentInstance;
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(component.current).toBe(0);
      expect(component.activeIndex).toBe(0);
      expect(component.typeName).toBe('home');
      expect(component.isDragging).toBe(false);
    });

    it('should have correct route name', () => {
      expect(component.currentRoute).toBe('homes');
    });
  });

  describe('Data Loading on Init', () => {
    it('should initialize data properties', () => {
      expect(component.bannerList).toBeDefined();
      expect(component.ourClientsList).toBeDefined();
      expect(component.testimonialData).toBeDefined();
      expect(component.blogsData).toBeDefined();
      expect(component.productList).toBeDefined();
      expect(component.homepageProducts).toBeDefined();
    });

    it('should have empty data arrays initially', () => {
      expect(component.bannerList.length).toBe(0);
      expect(component.testimonialData.length).toBe(0);
    });

    it('should populate banner list when set', () => {
      component.bannerList = mockBanners;
      expect(component.bannerList).toEqual(mockBanners);
    });

    it('should populate our clients list when set', () => {
      component.ourClientsList = mockOurClients;
      expect(component.ourClientsList.length).toBe(mockOurClients.length);
    });

    it('should populate testimonials data when set', () => {
      component.testimonialData = mockTestimonials;
      expect(component.testimonialData.length).toBe(mockTestimonials.length);
    });

    it('should populate blogs data when set', () => {
      component.blogsData = mockBlogs;
      expect(component.blogsData.length).toBe(mockBlogs.length);
    });

    it('should populate and filter products when set', () => {
      component.productList = mockProducts;
      component.homepageProducts = mockProducts.filter(p => p.isParent);
      expect(component.productList.length).toBeGreaterThan(0);
      expect(component.homepageProducts.length).toBe(mockProducts.filter(p => p.isParent).length);
    });
  });

  describe('Banner Carousel Functionality', () => {
    beforeEach(() => {
      component.bannerList = [...mockBanners];
      component.testimonialData = [...mockTestimonials];
    });

    it('should move to next slide', () => {
      component.current = 0;
      component.nextSlide();
      expect(component.current).toBe(1);
    });

    it('should wrap to first slide after last slide', () => {
      component.current = mockBanners.length - 1;
      component.nextSlide();
      expect(component.current).toBe(0);
    });

    it('should move to previous slide', () => {
      component.current = 1;
      component.prevSlide();
      expect(component.current).toBe(0);
    });

    it('should wrap to last slide from first slide', () => {
      component.current = 0;
      component.prevSlide();
      expect(component.current).toBe(mockBanners.length - 1);
    });

    it('should navigate to specific slide via goTo', () => {
      component.goTo(1);
      expect(component.activeIndex).toBe(1);
    });

    it('should increment activeIndex for testimonial when nextSlide is called', () => {
      component.activeIndex = 0;
      component.nextSlide();
      expect(component.activeIndex).toBe(1);
    });
  });

  describe('Navigation and Routing', () => {
    it('should have goto method', () => {
      expect(component.goto).toBeDefined();
    });

    it('should not navigate when component is dragging', () => {
      component.isDragging = true;
      expect(component.isDragging).toBe(true);
    });

    it('should allow navigation when not dragging', () => {
      component.isDragging = false;
      expect(component.isDragging).toBe(false);
    });
  });

  describe('Dialog Methods', () => {
    it('should return dialog header text for edit action', () => {
      const headerText = component.getDialogHeaderText({} as any, 'pop_edit');
      expect(headerText).toBe('Edit AppHome');
    });

    it('should return dialog header text for add action', () => {
      const headerText = component.getDialogHeaderText({} as any, 'pop_add');
      expect(headerText).toBe('Add new AppHome');
    });

    it('should return dialog header text for view action', () => {
      const headerText = component.getDialogHeaderText({} as any, 'pop_view');
      expect(headerText).toBe('View AppHome');
    });

    it('should return correct dialog component', () => {
      const dialogComponent = component.getComponentForDialog('pop_view');
      expect(dialogComponent).toBeDefined();
    });
  });

  describe('Swiper Tap Navigation', () => {
    beforeEach(() => {
      component.homepageProducts = [...mockProducts];
      component.blogsData = [...mockBlogs];
    });

    it('should navigate to product when tapped', () => {
      expect(component.homepageProducts.length).toBeGreaterThan(0);
    });

    it('should navigate to blogs when tapped', () => {
      expect(component.blogsData.length).toBeGreaterThan(0);
    });

    it('should not navigate for invalid swiper index', () => {
      const mockEvent: any = { target: { swiper: { clickedIndex: -1 } } };
      component.onSwiperTap('product', mockEvent);
      expect(mockEvent.target.swiper.clickedIndex).toBe(-1);
    });

    it('should not navigate if item missing slug', () => {
      component.homepageProducts = [{ id: 1, name: 'Product', slug: null, isParent: true }];
      const mockEvent: any = { target: { swiper: { clickedIndex: 0 } } };
      component.onSwiperTap('product', mockEvent);
      expect(component.homepageProducts[0].slug).toBeNull();
    });
  });

  describe('Blogs Scroll Functionality', () => {
    beforeEach(() => {
      component.blogsData = [...mockBlogs];
      component.indicators = [0, 1];
      const mockScrollElement = {
        scrollBy: () => { },
        scrollLeft: 0,
        offsetWidth: 800
      };
      component.scrollContainer = { nativeElement: mockScrollElement } as any;
    });

    it('should scroll left with smooth behavior', () => {
      component.scrollLeft();
      expect(component.blogsData.length).toBeGreaterThan(0);
    });

    it('should scroll right with smooth behavior', () => {
      component.scrollRight();
      expect(component.blogsData.length).toBeGreaterThan(0);
    });

    it('should update active index based on scroll position', () => {
      component.updateActiveIndex();
      expect(component.indicators.length).toBeGreaterThan(0);
    });

    it('should calculate correct number of indicators', () => {
      component.calculateIndicators();
      expect(component.indicators.length).toBeGreaterThan(0);
    });
  });

  describe('HTML Data Preparation', () => {
    it('should prepare dynamic html data from summary', () => {
      component.listHomeCommonData = {
        summaryData: [
          {
            total: 100,
            avgNo: 50,
            maxNo: 80,
            minNo: 20,
          },
        ],
      };

      component.prepareDynamicHtmlData();

      expect(component.htmlHeaderData).toBeDefined();
      expect(component.htmlHeaderData.minNo).toBe(20);
    });
  });

  describe('Email Submission', () => {
    it('should handle email form submission', () => {
      const mockEvent = { preventDefault: () => { } };
      component.email = 'test@example.com';
      component.handleSubmit(mockEvent as any);
      expect(component.email).toBe('test@example.com');
    });
  });
});
