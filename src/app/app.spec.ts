import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { HttpClient, HttpParams } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { Meta, Title } from '@angular/platform-browser';
import { Subject, of } from 'rxjs';
import { NO_ERRORS_SCHEMA, WritableSignal, signal } from '@angular/core';
import { MessageService } from 'primeng/api';

import { App } from './app';
import { EnumDataStore } from './enum-data.store';
import { HelperService } from './shared/helperService';
import { LookupService } from './shared/lookupService';
import { StorageService } from './core/storage.service';
import { StoreLanguages } from './shared/store-languages';
import { BaseService } from './sharedBase/baseService';
import { EnquiryFormComponent } from './components/enquiry-form/enquiry-form.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build router + events subject. Default url is /home. */
function makeRouter(url = '/home') {
  const events$ = new Subject<any>();
  return {
    events$,
    routerObj: {
      url,
      events: events$.asObservable(),
      navigate: vi.fn(),
      createUrlTree: () => ({ toString: () => '/' }),
      serializeUrl: () => '/',
    },
  };
}

/** Blank the navbar and footer: they have specs of their own, and here only whether they are shown matters. */
function stubLayout() {
  TestBed.overrideComponent(NavbarComponent, { set: { template: '', imports: [] } });
  TestBed.overrideComponent(FooterComponent, { set: { template: '', imports: [] } });
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let component: App;
  let el: HTMLElement;

  let mockTranslate: any;
  let mockMeta: any;
  let mockTitle: any;
  let mockLookup: any;
  let mockStorage: any;
  let mockHttp: any;
  let mockHelper: any;
  let enumData: WritableSignal<any>;
  let router: { routerObj: any; events$: Subject<any> };

  /**
   * Build and compile the TestBed.
   * @param url   - Router.url to simulate (default '/home')
   * @param lang  - Value returned for 'selectedLang' key by StorageService (default 'en')
   * @param storeLanguages - The store's DefaultLanguage (default 'en,hi,mr')
   */
  async function setup(url = '/home', lang = 'en', storeLanguages = 'en,hi,mr') {
    router = makeRouter(url);

    mockTranslate = {
      setFallbackLang: vi.fn(),
      use: vi.fn(),
      get: vi.fn().mockReturnValue(of('')),
      instant: vi.fn().mockReturnValue(''),
      onTranslationChange: new Subject(),
      onLangChange: new Subject(),
      onDefaultLangChange: new Subject(),
    };
    mockMeta = { addTags: vi.fn(), updateTag: vi.fn() };
    mockTitle = { setTitle: vi.fn() };
    mockLookup = {
      getDataEnum: vi.fn().mockReturnValue(of([{ section: 'test', value: '1' }])),
    };

    // Return lang for 'selectedLang', null for everything else.
    // Returning null for 'loginInfo' prevents LoginStore from attempting JSON.parse.
    mockStorage = {
      getItem: vi.fn().mockImplementation((key: string) =>
        key === 'selectedLang' ? lang : null
      ),
      setItem: vi.fn(),
    };

    mockHttp = { get: vi.fn().mockReturnValue(of([])) };
    enumData = signal<any>(null);
    mockHelper = {
      enumDataList: [],
      routeNavigate: vi.fn(),
      scrollToTop: vi.fn(),
      loginChange: new Subject<string>(),
      dataChange: new Subject<string>(),
    };

    vi.spyOn(BaseService, 'setHelperService');

    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: TranslateService, useValue: mockTranslate },
        { provide: Router, useValue: router.routerObj },
        { provide: ActivatedRoute, useValue: { snapshot: { params: {} }, params: of({}), queryParams: of({}) } },
        { provide: Meta, useValue: mockMeta },
        { provide: Title, useValue: mockTitle },
        { provide: LookupService, useValue: mockLookup },
        { provide: StorageService, useValue: mockStorage },
        { provide: HttpClient, useValue: mockHttp },
        { provide: HelperService, useValue: mockHelper },
        MessageService,
        { provide: EnumDataStore, useValue: { pageData: { data: enumData } } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });
    // Stub EnquiryFormComponent to avoid TranslatePipe DI scope conflicts
    TestBed.overrideComponent(EnquiryFormComponent, { set: { template: '', imports: [] } });
    stubLayout();
    await TestBed.compileComponents();
    TestBed.inject(StoreLanguages).set(storeLanguages);

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
  }

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.removeItem('app-theme');
    document.body.className = '';
  });

  // â”€â”€â”€ constructor â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  describe('constructor', () => {
    it('should create', async () => {
      await setup();
      expect(component).toBeTruthy();
    });

    it('calls BaseService.setHelperService with helperService', async () => {
      await setup();
      expect(BaseService.setHelperService).toHaveBeenCalledWith(mockHelper);
    });

    it('calls translate.setFallbackLang with stored language', async () => {
      await setup('/home', 'hi');
      expect(mockTranslate.setFallbackLang).toHaveBeenCalledWith('hi');
    });

    it('uses the store default when the stored language is not one of the store languages', async () => {
      await setup('/home', 'mr', 'gu,en');
      expect(mockTranslate.setFallbackLang).toHaveBeenCalledWith('gu');
      expect(mockStorage.setItem).toHaveBeenCalledWith('selectedLang', 'gu');
    });

    it('defaults language to "en" when storage returns null', async () => {
      // Pass lang=null-ish â€” setup() returns null for 'selectedLang' only when
      // explicitly not set; override the implementation to always return null.
      await setup('/home', 'en');
      // Reconfigure with null storage for selectedLang
      TestBed.resetTestingModule();
      vi.spyOn(BaseService, 'setHelperService');
      TestBed.configureTestingModule({
        imports: [App],
        providers: [
          { provide: TranslateService, useValue: mockTranslate },
          { provide: Router, useValue: router.routerObj },
          { provide: ActivatedRoute, useValue: { snapshot: { params: {} }, params: of({}), queryParams: of({}) } },
          { provide: Meta, useValue: mockMeta },
          { provide: Title, useValue: mockTitle },
          { provide: LookupService, useValue: mockLookup },
          { provide: StorageService, useValue: { getItem: vi.fn().mockReturnValue(null), setItem: vi.fn() } },
          { provide: HttpClient, useValue: mockHttp },
          { provide: HelperService, useValue: mockHelper },
          MessageService,
        ],
        schemas: [NO_ERRORS_SCHEMA],
      });
      TestBed.overrideComponent(EnquiryFormComponent, { set: { template: '', imports: [] } });
      stubLayout();
      await TestBed.compileComponents();
      const f2 = TestBed.createComponent(App);
      expect(mockTranslate.setFallbackLang).toHaveBeenCalledWith('en');
      f2.destroy();
    });

    it('adds theme class from StorageService when running in browser', async () => {
      // Setup with a storage that returns 'dark' for 'app-theme'
      router = makeRouter('/home');
      mockTranslate = {
        setFallbackLang: vi.fn(), use: vi.fn(),
        get: vi.fn().mockReturnValue(of('')), instant: vi.fn().mockReturnValue(''),
        onTranslationChange: new Subject(), onLangChange: new Subject(), onDefaultLangChange: new Subject(),
      };
      mockMeta = { addTags: vi.fn(), updateTag: vi.fn() };
      mockTitle = { setTitle: vi.fn() };
      mockLookup = { getDataEnum: vi.fn().mockReturnValue(of([])) };
      mockHttp = { get: vi.fn().mockReturnValue(of([])) };
      mockHelper = { enumDataList: [], routeNavigate: vi.fn(), scrollToTop: vi.fn() };
      vi.spyOn(BaseService, 'setHelperService');

      const darkStorage = {
        getItem: vi.fn().mockImplementation((key: string) => {
          if (key === 'selectedLang') return 'en';
          if (key === 'app-theme') return 'dark';
          return null;
        }),
        setItem: vi.fn(),
      };

      TestBed.configureTestingModule({
        imports: [App],
        providers: [
          { provide: TranslateService, useValue: mockTranslate },
          { provide: Router, useValue: router.routerObj },
          { provide: ActivatedRoute, useValue: { snapshot: { params: {} }, params: of({}), queryParams: of({}) } },
          { provide: Meta, useValue: mockMeta },
          { provide: Title, useValue: mockTitle },
          { provide: LookupService, useValue: mockLookup },
          { provide: StorageService, useValue: darkStorage },
          { provide: HttpClient, useValue: mockHttp },
          { provide: HelperService, useValue: mockHelper },
          MessageService,
        ],
        schemas: [NO_ERRORS_SCHEMA],
      });
      TestBed.overrideComponent(EnquiryFormComponent, { set: { template: '', imports: [] } });
      stubLayout();
      await TestBed.compileComponents();

      const addSpy = vi.spyOn(document.body.classList, 'add');
      TestBed.createComponent(App);
      expect(addSpy).toHaveBeenCalledWith('dark-theme');
    });

    it('uses "default" theme when storage returns null for app-theme', async () => {
      const addSpy = vi.spyOn(document.body.classList, 'add');
      await setup();
      expect(addSpy).toHaveBeenCalledWith('default-theme');
    });
  });

  // â”€â”€â”€ ngOnInit â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  describe('ngOnInit', () => {
    it('keeps loadComponent false until the enum data has loaded', async () => {
      await setup();
      fixture.detectChanges();
      expect(component.loadComponent).toBe(false);
    });

    it('shares the enum data with helperService and sets loadComponent once it loads', async () => {
      const enumResult = [{ section: 'x', value: '1' }];
      await setup();
      fixture.detectChanges();

      enumData.set(enumResult);
      fixture.detectChanges();

      expect(mockHelper.enumDataList).toEqual(enumResult);
      expect(component.loadComponent).toBe(true);
    });

    it('calls setSeo on NavigationStart router event', async () => {
      vi.useFakeTimers();
      await setup();
      fixture.detectChanges();
      const setSeoSpy = vi.spyOn(component, 'setSeo');
      router.events$.next(new NavigationStart(1, '/products'));
      await vi.advanceTimersByTimeAsync(1000);
      expect(setSeoSpy).toHaveBeenCalledWith('/products');
    });

    it('does NOT call setSeo for non-NavigationStart events', async () => {
      vi.useFakeTimers();
      await setup();
      fixture.detectChanges();
      const setSeoSpy = vi.spyOn(component, 'setSeo');
      router.events$.next({ type: 'NavigationEnd', url: '/home' });
      await vi.advanceTimersByTimeAsync(1000);
      expect(setSeoSpy).not.toHaveBeenCalled();
    });
  });

  // â”€â”€â”€ template â€” conditional rendering â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  describe('template â€” conditional navbar/footer/enquiry-form', () => {
    it('renders navbar, enquiry-form and footer when url is /home', async () => {
      await setup('/home');
      fixture.detectChanges();
      expect(el.querySelector('app-navbar')).not.toBeNull();
      expect(el.querySelector('app-enquiry-form')).not.toBeNull();
      expect(el.querySelector('app-footer')).not.toBeNull();
    });

    it('hides navbar, enquiry-form and footer when url is /login', async () => {
      await setup('/login');
      fixture.detectChanges();
      expect(el.querySelector('app-navbar')).toBeNull();
      expect(el.querySelector('app-enquiry-form')).toBeNull();
      expect(el.querySelector('app-footer')).toBeNull();
    });

    it('hides navbar, enquiry-form and footer when url is /', async () => {
      await setup('/');
      fixture.detectChanges();
      expect(el.querySelector('app-navbar')).toBeNull();
      expect(el.querySelector('app-enquiry-form')).toBeNull();
      expect(el.querySelector('app-footer')).toBeNull();
    });

    it('always renders router-outlet', async () => {
      await setup('/home');
      fixture.detectChanges();
      expect(el.querySelector('router-outlet')).not.toBeNull();
    });
  });

  // â”€â”€â”€ openEnquiryForm() â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  describe('openEnquiryForm()', () => {
    it('delegates to enquiryForm.open()', async () => {
      await setup('/home');
      fixture.detectChanges();
      const mockOpen = vi.fn();
      component.enquiryForm = { open: mockOpen } as unknown as EnquiryFormComponent;
      component.openEnquiryForm();
      expect(mockOpen).toHaveBeenCalledOnce();
    });
  });

  // â”€â”€â”€ handleEnquirySubmit() â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  describe('handleEnquirySubmit()', () => {
    it('does not throw when called with a payload', async () => {
      await setup();
      const payload = { name: 'Test', email: 'test@example.com' };
      expect(() => component.handleEnquirySubmit(payload)).not.toThrow();
    });

    it('handles empty payload without throwing', async () => {
      await setup();
      expect(() => component.handleEnquirySubmit({})).not.toThrow();
    });
  });

  // â”€â”€â”€ setSeo() â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  describe('setSeo()', () => {
    it('sets title and meta tags when API returns results', async () => {
      await setup();
      const seoData = [{
        title: 'Page Title',
        keyWords: 'kw1,kw2',
        description: 'Page desc',
        ogType: 'website',
        url: 'https://example.com',
        imageUrl: 'https://example.com/img.jpg',
      }];
      mockHttp.get = vi.fn().mockReturnValue(of(seoData));
      component.setSeo('/about');
      expect(mockTitle.setTitle).toHaveBeenCalledWith('Page Title');
      expect(mockMeta.updateTag).toHaveBeenCalledWith({ name: 'keywords', content: 'kw1,kw2' });
      expect(mockMeta.updateTag).toHaveBeenCalledWith({ name: 'description', content: 'Page desc' });
      expect(mockMeta.updateTag).toHaveBeenCalledWith({ property: 'og:title', content: 'Page Title' });
      expect(mockMeta.updateTag).toHaveBeenCalledWith({ property: 'og:type', content: 'website' });
      expect(mockMeta.updateTag).toHaveBeenCalledWith({ property: 'og:url', content: 'https://example.com' });
      expect(mockMeta.updateTag).toHaveBeenCalledWith({ property: 'og:image', content: 'https://example.com/img.jpg' });
      expect(mockMeta.updateTag).toHaveBeenCalledWith({ property: 'og:description', content: 'Page desc' });
      // index or noindex depends on environment.seoCrawling.
      expect(mockMeta.updateTag).toHaveBeenCalledWith({ name: 'robots', content: expect.stringMatching(/index/) });
    });

    it('calls http.get with correct URL and query param', async () => {
      await setup();
      mockHttp.get = vi.fn().mockReturnValue(of([]));
      component.setSeo('/contact');
      const [url, options] = mockHttp.get.mock.calls[0];
      expect(url).toContain('Seo/Search');
      expect((options.params as HttpParams).get('name')).toBe('contact');
    });

    it('strips leading slash from path when building the SEO param', async () => {
      await setup();
      mockHttp.get = vi.fn().mockReturnValue(of([]));
      component.setSeo('/products');
      const [, options] = mockHttp.get.mock.calls[0];
      expect((options.params as HttpParams).get('name')).toBe('products');
    });

    it('does NOT set title or tags when API returns empty array', async () => {
      await setup();
      mockHttp.get = vi.fn().mockReturnValue(of([]));
      component.setSeo('/missing');
      expect(mockTitle.setTitle).not.toHaveBeenCalled();
      expect(mockMeta.updateTag).not.toHaveBeenCalled();
    });
  });

  // â”€â”€â”€ default properties â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  describe('default properties', () => {
    it('title is "Kendroz.Angular"', async () => {
      await setup();
      expect(component.title).toBe('Kendroz.Angular');
    });

    it('loadComponent initialises to false', async () => {
      await setup();
      expect(component.loadComponent).toBe(false);
    });

    it('isUserLoggedIn initialises to false', async () => {
      await setup();
      expect(component.isUserLoggedIn).toBe(false);
    });
  });
});
