import { Injectable, NgZone, inject } from '@angular/core';

declare const google: any;

@Injectable({ providedIn: 'root' })
export class GoogleAuthService {
  private zone = inject(NgZone);
  private callback: any = null;
  private scriptLoaded = false;
  private initialized = false;

  showButton(clientId: string, element: HTMLElement, callback: any): void {
    this.callback = callback;
    if (this.scriptLoaded) {
      this.renderButton(clientId, element);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => {
      this.scriptLoaded = true;
      this.renderButton(clientId, element);
    };
    document.head.appendChild(script);
  }

  private renderButton(clientId: string, element: HTMLElement): void {
    // initialize() is a one-time, page-global call - calling it again per button just overwrites the
    // last one's config and logs a GSI warning. The callback below always re-reads this.callback, so
    // one initialize() correctly keeps routing each click to whichever button was shown most recently.
    if (!this.initialized) {
      google.accounts.id.initialize({
        client_id: clientId,
        callback: (res: any) => this.onCredential(res),
        use_fedcm_for_button: false,
      });
      this.initialized = true;
    }
    google.accounts.id.renderButton(element, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: 300 });
  }

  private onCredential(res: any) {
    const payload = JSON.parse(atob(res.credential.split('.')[1]));
    this.zone.run(() => {
      this.callback.emit({
        givenName: payload.given_name,
        familyName: payload.family_name,
        email: payload.email,
        idToken: res.credential,
        image: payload.picture,
      });
    });
  }
}
