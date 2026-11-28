import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { VariantConfigService } from '../variant-config.service';

export type NewsletterStatus = 'idle' | 'sending' | 'done' | 'already' | 'invalid' | 'error';

interface SubscribeResult { alreadySubscribed?: boolean }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** i18n key of the line shown under the form for each status; none while idle. */
const STATUS_TEXT: Partial<Record<NewsletterStatus, string>> = {
  done: 'home.newsletter.success',
  already: 'home.newsletter.already',
  invalid: 'home.newsletter.invalid',
  error: 'home.newsletter.failed',
};

/**
 * One newsletter box (home newsletter section, footer): its email, its status, and the call that adds the visitor to
 * this store's subscribers (Subscriber/Subscribe - open to visitors who are not logged in). Provide it per component.
 */
@Injectable()
export class NewsletterForm {
  private readonly http = inject(HttpClient);
  private readonly site = inject(VariantConfigService);

  email = '';
  readonly status = signal<NewsletterStatus>('idle');
  readonly sending = computed(() => this.status() === 'sending');
  readonly message = computed(() => STATUS_TEXT[this.status()] ?? '');
  readonly isError = computed(() => this.status() === 'invalid' || this.status() === 'error');

  submit(event?: Event): void {
    event?.preventDefault();
    if (this.sending()) return;
    const email = this.email.trim();
    if (!EMAIL.test(email)) {
      this.status.set('invalid');
      return;
    }
    this.status.set('sending');
    this.http
      .post<SubscribeResult | { data?: SubscribeResult }>(environment.apiBaseUrl + 'Subscriber/Subscribe', { email, vendorId: this.site.vendorId() })
      .subscribe({
        next: (res) => {
          // The API may wrap results in { data }.
          const result = ((res as { data?: SubscribeResult })?.data ?? res) as SubscribeResult;
          this.status.set(result?.alreadySubscribed ? 'already' : 'done');
          this.email = '';
        },
        error: () => this.status.set('error'),
      });
  }
}
