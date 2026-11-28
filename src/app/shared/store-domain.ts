import { Injectable, inject } from '@angular/core';
import { PlatformLocation } from '@angular/common';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/** The header the API reads the storefront's domain from (BaseApi Utilities/StoreDomain.cs). */
export const STORE_DOMAIN_HEADER = 'X-Store-Domain';

/**
 * The domain this storefront is opened on (e.g. mobile.wazl.in): it picks the shop (vendor) whose data and look the
 * site shows. environment.templateDomain overrides it for testing on localhost. Works during server rendering too
 * (the request's host) and in the browser.
 */
export function storeDomain(platformLocation: PlatformLocation): string {
  return (environment.templateDomain || platformLocation.hostname || '').trim();
}

/**
 * Sends the storefront's domain with every API request, so the API shows only that shop's records to visitors and
 * gives what they create (account, cart, order) to that shop. A logged-in user's own shop still wins on the API.
 */
@Injectable()
export class StoreDomainInterceptor implements HttpInterceptor {
  private readonly platformLocation = inject(PlatformLocation);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const domain = storeDomain(this.platformLocation);
    if (!domain || !req.url.startsWith(environment.apiBaseUrl) || req.headers.has(STORE_DOMAIN_HEADER)) {
      return next.handle(req);
    }
    return next.handle(req.clone({ setHeaders: { [STORE_DOMAIN_HEADER]: domain } }));
  }
}
