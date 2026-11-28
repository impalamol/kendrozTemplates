import { Injectable, computed, inject } from '@angular/core';
import { AboutStore } from '../pages/custom/abouts/abouts.store';
import { About } from '../core/model';

/** A social network the store can link: the About field it reads, its label and Remix icon, and a short key. */
const NETWORKS: { field: keyof About; key: string; label: string; icon: string }[] = [
  { field: 'linkedinUrl', key: 'linkedin', label: 'LinkedIn', icon: 'ri-linkedin-fill' },
  { field: 'twitterUrl', key: 'x', label: 'X (Twitter)', icon: 'ri-twitter-x-line' },
  { field: 'facebookUrl', key: 'facebook', label: 'Facebook', icon: 'ri-facebook-fill' },
  { field: 'instagramUrl', key: 'instagram', label: 'Instagram', icon: 'ri-instagram-line' },
];

export interface SocialLink {
  /** "linkedin", "x", "facebook", "instagram" - for per-network styling. */
  key: string;
  label: string;
  icon: string;
  url: string;
}

/** "linkedin.com/company/x" -> "https://linkedin.com/company/x"; '' for no URL. */
export function externalUrl(value: string | null | undefined): string {
  const url = (value ?? '').trim();
  if (!url || url.toLowerCase() === 'null') return '';
  return /^https?:\/\//i.test(url) ? url : `https://${url.replace(/^\/+/, '')}`;
}

/** The social links of an About record: only the networks it has a URL for, in a fixed order. */
export function socialLinksOf(about: About | null | undefined): SocialLink[] {
  return NETWORKS
    .map(({ field, key, label, icon }) => ({ key, label, icon, url: externalUrl(about?.[field] as string | undefined) }))
    .filter((link) => link.url);
}

/**
 * The store's social links (navbar, footer, contact page): the LinkedIn / X / Facebook / Instagram URLs of its About
 * record (About/Get, scoped to this store by the API). The record is loaded once and shared with the home and About
 * pages; a network without a URL is left out, so no icon ever points nowhere.
 */
@Injectable({ providedIn: 'root' })
export class StoreSocialLinks {
  private readonly aboutStore = inject(AboutStore);

  readonly links = computed(() =>
    socialLinksOf((this.aboutStore.list.entities() as About[] | undefined)?.find((a) => a.isActive !== false)));

  constructor() {
    this.aboutStore.loadList({});
  }
}
