import { Injectable, Injector, inject } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { VariantConfigService } from '../variant-config.service';

/** The header the API reads the preview token from (KENDROZ Services/DesignPreviewToken.cs). */
const PREVIEW_HEADER = 'X-Preview-Design';

/**
 * API actions that change data (cart, wishlist, orders, payments, reviews, forms, uploads). Everything else - the
 * Get/Search/GetById reads, and logging in - still goes through.
 */
const WRITE_ACTIONS = new Set([
  'add', 'addorder', 'draft', 'update', 'delete', 'remove', 'fileupload', 'importdata', 'importdatasync',
  'cartquantityupdate', 'applycouponlogic', 'cancelorder', 'requestreturn', 'submitreview', 'updateorderstatus',
  'initiaterazorpay', 'verifyrazorpaypayment',
]);

/**
 * The admin's design preview (?design=...) is view only: no adding to the cart or wishlist, no orders, no forms, also
 * for a logged-in user. The buttons are hidden in preview; this stops anything that still slips through before it
 * reaches the API. Every other API call carries the preview token, so the API shows the store without a login.
 */
@Injectable()
export class PreviewReadOnlyInterceptor implements HttpInterceptor {
  // Looked up per request, not injected: VariantConfigService itself needs HttpClient, which needs this interceptor.
  private readonly injector = inject(Injector);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!req.url.startsWith(environment.apiBaseUrl)) return next.handle(req);
    const preview = this.injector.get(VariantConfigService);
    if (!preview.isPreview) return next.handle(req);

    const action = req.url.split('?')[0].replace(/\/+$/, '').split('/').pop()?.toLowerCase() ?? '';
    if (!WRITE_ACTIONS.has(action)) {
      return next.handle(req.clone({ setHeaders: { [PREVIEW_HEADER]: preview.previewVendorParam! } }));
    }

    const message = 'Preview mode is view only.';
    this.injector.get(MessageService).add({ severity: 'info', summary: 'Preview', detail: message, life: 3000 });
    return throwError(() => new HttpErrorResponse({ status: 403, statusText: 'Preview', url: req.url, error: { message } }));
  }
}
