/**
 * The admin's "Login As User" puts a customer's login on this storefront (see pages/auth/impersonate). That login carries
 * the impersonation details, so the storefront can show the banner and end the session on the server.
 */
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { StorageService } from '../core/storage.service';

export interface StorefrontImpersonation {
  targetName: string;
  vendorName: string;
  sessionId: number;
}

/** Where the impersonation details are kept (apart from the login itself). */
export const IMPERSONATION_KEY = 'storefront.impersonation';

@Injectable({ providedIn: 'root' })
export class StorefrontImpersonationService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  /** The impersonation in progress, or null when the customer logged in normally. */
  current(): StorefrontImpersonation | null {
    try {
      const raw = this.storage.getItem(IMPERSONATION_KEY);
      const impersonation = raw ? JSON.parse(raw) : null;
      return impersonation?.sessionId
        ? { targetName: impersonation.targetName ?? '', vendorName: impersonation.vendorName ?? '', sessionId: impersonation.sessionId }
        : null;
    } catch {
      return null;
    }
  }

  /** Ends the impersonation on the server (recorded in the audit, token revoked), then clears the login here. */
  exit(): Observable<void> {
    return this.http.post(environment.apiBaseUrl + 'Impersonation/Exit', {}).pipe(
      // Cleared even if the server did not answer: a stuck login is worse than a missing audit line.
      catchError(() => of(null)),
      map(() => undefined),
      tap(() => {
        this.storage.removeItem('loginInfo');
        this.storage.removeItem(IMPERSONATION_KEY);
      }),
    );
  }
}
