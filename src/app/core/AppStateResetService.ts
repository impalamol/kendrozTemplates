import { Injectable, inject } from '@angular/core';
import { AppUserStore } from '../pages/user/appUsers/appUsers.store';

@Injectable({ providedIn: 'root' })
export class AppStateResetService {
  private readonly stores = [
    inject(AppUserStore),
  ];

  private readonly clearCandidates = ['clearLogin', 'logout', 'clearList', 'clearItem', 'clearHome', 'clearAll', 'clear'];

  private tryClear(store: any): void {
    if (!store) return;
    for (const method of this.clearCandidates) {
      try {
        if (typeof store[method] === 'function') {
          store[method]();
        }
      } catch {
        // swallow to keep reset robust
      }
    }
  }

  resetAll(): void {
    this.stores.forEach(s => this.tryClear(s));
  }

  resetStores(...extraStores: any[]): void {
    [...this.stores, ...extraStores].forEach(s => this.tryClear(s));
  }
}
