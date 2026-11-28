/**
 * AuthInterceptor — attaches the JWT Bearer token to every outgoing
 * HTTP request so the backend can authenticate the user.
 *
 * It also skips token attachment for:
 * - Translation file requests (/i18n/*.json)
 * - Server-side rendering (no localStorage available on the server)
 */
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StorageService } from '../core/storage.service';
import { isPlatformBrowser } from '@angular/common';
import { SOURCE_LANGUAGE, StoreLanguages } from './store-languages';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private readonly storeLanguages = inject(StoreLanguages);

  constructor(
    public storageService: StorageService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Skip auth for translation file requests
    if (req.url.includes('/i18n/')) {
      return next.handle(req);
    }

    // During SSR, localStorage is not available — skip token attachment
    if (!isPlatformBrowser(this.platformId)) {
      return next.handle(req);
    }

    // Read the stored login info and extract the JWT token
    let token = '';
    let data: any = this.storageService?.getItem('loginInfo');
    if (data && data !== 'undefined' && data !== 'null' && typeof data === 'string') {
      data = JSON.parse(data);
      token = data?.token ?? '';
    }
    // The content language, as its code ("gu"): the visitor's choice when the store offers it, else the store's
    // default. English is the original text, so it asks for no translation ('').
    const lang = this.storeLanguages.resolve(this.storageService.getItem('selectedLang'));
    const language = lang === SOURCE_LANGUAGE ? '' : lang;
    // Clone the request and add the Authorization header
    req = req.clone({
      setHeaders: {
        'Accept': 'application/json',
        'Lang'       : language,
        'Authorization': `Bearer ${token}`,
      },
    });

    return next.handle(req);
  }
}
