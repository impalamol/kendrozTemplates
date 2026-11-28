import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly serverStorage = new Map<string, string>();

  setItem(key: string, value: string): void {
    this.isBrowser ? localStorage.setItem(key, value) : this.serverStorage.set(key, value);
  }

  getItem(key: string): string | null {
    return this.isBrowser ? localStorage.getItem(key) : (this.serverStorage.get(key) ?? null);
  }

  removeItem(key: string): void {
    this.isBrowser ? localStorage.removeItem(key) : this.serverStorage.delete(key);
  }

  clear(): void {
    this.isBrowser ? localStorage.clear() : this.serverStorage.clear();
  }
}
