import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PlatformLocation } from '@angular/common';
import { environment } from '../../environments/environment';
import { STORE_DOMAIN_HEADER, StoreDomainInterceptor } from './store-domain';

function setup(hostname = 'mobile.wazl.in') {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptorsFromDi()),
      provideHttpClientTesting(),
      { provide: HTTP_INTERCEPTORS, useClass: StoreDomainInterceptor, multi: true },
      { provide: PlatformLocation, useValue: { hostname } },
    ],
  });
  return { http: TestBed.inject(HttpClient), backend: TestBed.inject(HttpTestingController) };
}

describe('StoreDomainInterceptor', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('sends the storefront\'s domain with every API request', () => {
    const { http, backend } = setup();

    http.post(environment.apiBaseUrl + 'Product/Get', {}).subscribe();

    const req = backend.expectOne(environment.apiBaseUrl + 'Product/Get');
    expect(req.request.headers.get(STORE_DOMAIN_HEADER)).toBe(environment.templateDomain || 'mobile.wazl.in');
    req.flush({});
  });

  it('leaves other requests alone (the site\'s own files, other servers)', () => {
    const { http, backend } = setup();

    http.get('/config/variant-config.json').subscribe();
    http.get('https://checkout.razorpay.com/v1/checkout.js').subscribe();

    expect(backend.expectOne('/config/variant-config.json').request.headers.has(STORE_DOMAIN_HEADER)).toBe(false);
    expect(backend.expectOne('https://checkout.razorpay.com/v1/checkout.js').request.headers.has(STORE_DOMAIN_HEADER)).toBe(false);
    backend.match(() => true).forEach((r) => r.flush({}));
  });
});
