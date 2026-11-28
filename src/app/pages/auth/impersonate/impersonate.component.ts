/**
 * Landing page for "Login As User" from the admin panel: opened in a new tab at /impersonate#code=... It exchanges the
 * one-time code for the customer's login, stores it the same way the normal login does, and opens the home page.
 */
import { Component, PLATFORM_ID, inject, OnInit, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { StorageService } from '../../../core/storage.service';
import { IMPERSONATION_KEY } from '../../../shared/storefront-impersonation';

@Component({
  selector: 'app-impersonate',
  standalone: true,
  template: `<div class="impersonate"><p>{{ message() }}</p></div>`,
  styles: [`.impersonate { padding: 2rem; text-align: center; }`],
})
export class ImpersonateComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly message = signal('Logging you in...');

  ngOnInit() {
    // The code is in the URL fragment, so it never reaches a server; this only runs in the browser.
    if (!isPlatformBrowser(this.platformId)) return;

    const code = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('code');
    // Take the code out of the address bar at once.
    window.history.replaceState(null, '', window.location.pathname);
    if (!code) {
      this.message.set('This login link is missing its code. Start again from the admin.');
      return;
    }

    this.http.post<Record<string, unknown>>(environment.apiBaseUrl + 'Impersonation/Redeem', { code }).subscribe({
      next: (body) => {
        // The API wraps every response as { success, data, ... }; the login is the data (as in LoginsService).
        const session = (body && 'data' in body ? body['data'] : body) as Record<string, unknown>;
        if (!session?.['token']) {
          this.message.set('This login link has expired. Start again from the admin.');
          return;
        }
        this.storage.setItem('loginInfo', JSON.stringify({ ...session, isUserLoggedIn: true }));
        // The bar's details, under their own key: nothing else writes it, so a later login refresh cannot hide the bar.
        this.storage.setItem(IMPERSONATION_KEY, JSON.stringify(session['impersonation'] ?? null));
        // A full load: the login store reads the stored login when the app starts.
        window.location.assign('/home');
      },
      error: (error) => {
        const body = error?.error as { message?: string; errors?: { message?: string }[] } | undefined;
        this.message.set(body?.errors?.[0]?.message || body?.message || 'This login link has expired. Start again from the admin.');
      },
    });
  }
}
