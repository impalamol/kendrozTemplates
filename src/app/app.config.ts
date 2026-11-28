/**
 * App Configuration — defines all providers (services, modules, interceptors)
 * that are available throughout the entire application.
 *
 * This is the equivalent of the old AppModule's `providers` array,
 * but using the modern standalone API introduced in Angular 15+.
 */
import { ApplicationConfig, importProvidersFrom, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { PlatformLocation } from '@angular/common';
import { baseHref } from './shared/base-href';
import { routes } from './app.routes';
import { HTTP_INTERCEPTORS, HttpBackend, provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideClientHydration, withEventReplay, withHttpTransferCacheOptions, withI18nSupport, withIncrementalHydration } from '@angular/platform-browser';
import { MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TRANSLATE_HTTP_LOADER_CONFIG } from '@ngx-translate/http-loader';
import { FallbackTranslateLoader } from './shared/store-languages';
import { AuthInterceptor } from './shared/auth.interceptor';
import { loadSiteTemplate } from './site-template.initializer';
import { StoreDomainInterceptor } from './shared/store-domain';
import { PreviewReadOnlyInterceptor } from './shared/preview-read-only.interceptor';

/** Factory that creates the translation file loader (English UI text for a language without an i18n file). */
export function HttpLoaderFactory(handler: HttpBackend) {
  return new FallbackTranslateLoader();
}

const clientHydration = provideClientHydration(
  withEventReplay(),
  withHttpTransferCacheOptions({ includePostRequests: true }),
  withI18nSupport(),
  withIncrementalHydration(),
);

export const appConfig: ApplicationConfig = {
  providers: [
    // SSR: enables client-side hydration so the browser picks up
    // where the server-rendered HTML left off (avoids flicker).
    // withHttpTransferCacheOptions caches HTTP responses from server → client,
    // so API calls made during SSR are NOT repeated in the browser.
    // includePostRequests is needed because this project's API uses POST endpoints.
    clientHydration,

    // Zone.js change detection with event coalescing for better performance.
    provideZoneChangeDetection({ eventCoalescing: true }),

    // Global error listeners for uncaught errors and promise rejections.
    provideBrowserGlobalErrorListeners(),

    // Router with all application routes.
    provideRouter(routes),

    // HttpClient with DI-based interceptors and fetch API backend.
    provideHttpClient(withInterceptorsFromDi(), withFetch()),

    // Attach the auth token to every outgoing HTTP request.
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },

    // Tell the API which shop this storefront is (its domain): visitors see only that shop's data.
    { provide: HTTP_INTERCEPTORS, useClass: StoreDomainInterceptor, multi: true },

    // The admin's design preview (?design=...) is view only: block cart/wishlist/order/form writes.
    { provide: HTTP_INTERCEPTORS, useClass: PreviewReadOnlyInterceptor, multi: true },

    // Before anything else loads: the site's look (layouts, logo, favicon) from the web template of the store
    // whose domain the site is opened on (else public/config/variant-config.json).
    provideAppInitializer(loadSiteTemplate),

    // Enable Angular animations (loaded asynchronously for performance).
    provideAnimationsAsync(),

    // i18n: configure where translation JSON files are loaded from.
    {
      provide: TRANSLATE_HTTP_LOADER_CONFIG,
      useFactory: () => ({ prefix: baseHref(inject(PlatformLocation)) + 'i18n/', suffix: '.json' })
    },
    importProvidersFrom(
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpBackend],
        },
        defaultLanguage: 'en',
        useDefaultLang: true,
      })
    ),

    // PrimeNG toast/message service (used by p-toast components).
    MessageService,

    // PrimeNG theme configuration using the Aura theme preset.
    providePrimeNG(
      { ripple: true },
      {
        theme: {
          preset: Aura,
          options: { darkModeSelector: false }
        }
      }
    ),
  ],
};

/**
 * Layout switcher preview tabs (index.html sets html.previewBoot): the server rendered the *published* layout, so
 * instead of hydrating that markup the browser renders the page itself, with the tab's picks applied from the start.
 */
export const appConfigWithoutHydration: ApplicationConfig = {
  providers: appConfig.providers.filter((provider) => provider !== clientHydration),
};
