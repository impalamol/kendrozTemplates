import { describe, expect, it } from 'vitest';
import { externalUrl, socialLinksOf } from './store-social-links';

describe('store-social-links', () => {
  it('makes a saved link absolute, and drops empty ones', () => {
    expect(externalUrl('https://x.com/shop')).toBe('https://x.com/shop');
    expect(externalUrl('facebook.com/shop')).toBe('https://facebook.com/shop');
    expect(externalUrl('  ')).toBe('');
    expect(externalUrl('null')).toBe('');
    expect(externalUrl(undefined)).toBe('');
  });

  it('lists only the networks the About record has, in a fixed order', () => {
    const links = socialLinksOf({
      instagramUrl: 'instagram.com/shop',
      linkedinUrl: 'https://linkedin.com/company/shop',
      twitterUrl: '',
    });
    expect(links.map((l) => l.key)).toEqual(['linkedin', 'instagram']);
    expect(links[1]).toEqual({ key: 'instagram', label: 'Instagram', icon: 'ri-instagram-line', url: 'https://instagram.com/shop' });
    expect(socialLinksOf(null)).toEqual([]);
  });
});
