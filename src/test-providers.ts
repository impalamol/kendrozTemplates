import { Injectable } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslateLoader, provideTranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import en from '../public/i18n/en.json';

/** Serves the app's English strings synchronously, so a component renders real text on its first change detection. */
@Injectable()
class EnglishTranslateLoader implements TranslateLoader {
  getTranslation(): Observable<any> {
    return of(en);
  }
}

/**
 * Providers every spec gets (angular.json test "providersFile"). A spec that imports
 * TranslateModule.forRoot() replaces these with an empty TranslateService of its own.
 */
export default [
  // No spec talks to the real API: requests nobody answers stay pending (VariantConfigService's
  // GetByDomain used to reach the live server from every spec that did not stub it).
  provideHttpClient(),
  provideHttpClientTesting(),
  provideTranslateService({
    loader: provideTranslateLoader(EnglishTranslateLoader),
    lang: 'en',
    fallbackLang: 'en',
  }),
];
