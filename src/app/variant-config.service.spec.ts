import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PlatformLocation } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';
import { VariantConfigService } from './variant-config.service';

const tempDetail = JSON.stringify({ common: { productCard: 7 }, home: { hero: 2 }, wishlist: { wishlistCard: 2 } });
const fileConfig = { common: { productCard: 2 }, home: { hero: 1 } };

function setup(hostname = 'mobile.wazl.in') {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: PlatformLocation, useValue: { hostname } },
    ],
  });
  return { service: TestBed.inject(VariantConfigService), http: TestBed.inject(HttpTestingController) };
}

const byDomain = environment.apiBaseUrl + 'VendorConfiguration/GetByDomain';

describe('VariantConfigService', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('uses the web template of the store whose domain the site is opened on', async () => {
    const { service, http } = setup();
    const config = firstValueFrom(service.getAll());

    const req = http.expectOne(byDomain);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ domain: environment.templateDomain || 'mobile.wazl.in' });
    req.flush({
      success: true,
      data: {
        id: 1, name: 'ADM', vendorId: 1, vendorName: 'WEBAPPZAP', tempDetail,
        logoImage: '[{"fileName":"logo.png","filePath":"WebTemplate/logo.png","type":"WebTemplate"}]',
        faviconImage: '[{"fileName":"icon.png","filePath":"WebTemplate/icon.png","type":"WebTemplate"}]',
      },
    });

    expect(await config).toEqual(JSON.parse(tempDetail));
    expect(service.logoUrl()).toBe(environment.apiBaseUrl + 'ImportFiles/WebTemplate/logo.png');
    expect(service.faviconUrl()).toBe(environment.apiBaseUrl + 'ImportFiles/WebTemplate/icon.png');
    expect(service.vendorName()).toBe('WEBAPPZAP');
  });

  it('falls back to variant-config.json when no store is set up for the domain', async () => {
    const { service, http } = setup('localhost');
    const config = firstValueFrom(service.getAll());

    http.expectOne(byDomain).flush({ success: false, message: 'No store is set up for localhost.' }, { status: 404, statusText: 'Not Found' });
    http.expectOne('/config/variant-config.json').flush(fileConfig);

    expect(await config).toEqual(fileConfig);
    expect(service.logoUrl()).toBeNull();
    expect(service.faviconUrl()).toBeNull();
  });

  it('falls back to variant-config.json when the template\'s settings are not valid JSON', async () => {
    const { service, http } = setup();
    const config = firstValueFrom(service.getAll());

    http.expectOne(byDomain).flush({ success: true, data: { id: 1, tempDetail: '{ not json', logoImage: null, faviconImage: null } });
    http.expectOne('/config/variant-config.json').flush(fileConfig);

    expect(await config).toEqual(fileConfig);
  });

  it('loads once: later calls reuse the result', async () => {
    const { service, http } = setup();
    const first = firstValueFrom(service.getAll());
    http.expectOne(byDomain).flush({ success: true, data: { id: 1, tempDetail, logoImage: null, faviconImage: null } });
    await first;

    expect(await firstValueFrom(service.getAll())).toEqual(JSON.parse(tempDetail));
    http.expectNone(byDomain);
  });
});
