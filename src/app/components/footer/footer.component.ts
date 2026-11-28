import { Component, Input, computed, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { VariantConfigService } from '../../variant-config.service';
import { StoreSocialLinks } from '../../shared/store-social-links';
import { NewsletterForm } from '../../shared/newsletter-subscribe';

type FooterVariant = 1 | 2 | 3 | 4 | 5 | 6;

interface FooterLink {
  href: string;
  label: string;
}

/**
 * Site footer, shown on every page by the app root. `.footer` is the base, `.footer1`…`.footer6`
 * (common.footer) re-skin it; design 5 swaps the link columns for one compact row.
 */
@Component({
  selector: 'app-footer',
  imports: [RouterModule, TranslateModule, FormsModule],
  providers: [NewsletterForm],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  @Input() footerMove = false;
  @Input() variant: FooterVariant = 1;

  readonly currentYear = new Date().getFullYear();

  private readonly siteTemplate = inject(VariantConfigService);
  /** The store's logo from its web template; without one the vendor name is shown instead. */
  readonly logoSrc = computed(() => this.siteTemplate.logoUrl());
  readonly logoAlt = computed(() => this.siteTemplate.vendorName() || 'Kendroz Filters Pvt Ltd');

  /** "Follow Us": the social links on the store's About record; hidden when there are none. */
  readonly socialLinks = inject(StoreSocialLinks).links;

  /** The footer's email box: subscribes the visitor to this store's newsletter. */
  readonly newsletter = inject(NewsletterForm);

  readonly columns: { heading: string; links: FooterLink[] }[] = [
    {
      heading: 'footer.shopHeading',
      links: [
        { href: '/home', label: 'footer.home' },
        { href: '/product', label: 'footer.products' },
        { href: '/blogs', label: 'footer.blogs' },
      ],
    },
    {
      heading: 'footer.companyHeading',
      links: [
        { href: '/abouts', label: 'footer.aboutUs' },
        { href: '/contacts', label: 'footer.contactUs' },
        { href: '/faqs', label: 'footer.faqs' },
      ],
    },
    {
      heading: 'footer.quickLinksHeading',
      links: [
        { href: '/buyOrders', label: 'footer.myOrders' },
        { href: '/wishLists', label: 'footer.wishlist' },
        { href: '/login', label: 'footer.login' },
      ],
    },
    {
      heading: 'footer.supportHeading',
      links: [
        { href: '/contacts', label: 'footer.contactUs' },
        { href: '/privacy-policy', label: 'footer.privacyPolicy' },
        { href: '/terms-conditions', label: 'footer.termsConditions' },
      ],
    },
  ];

  /** Design 5's single row of links. */
  readonly compactLinks: FooterLink[] = [
    { href: '/home', label: 'footer.home' },
    { href: '/product', label: 'footer.products' },
    { href: '/abouts', label: 'footer.aboutUs' },
    { href: '/contacts', label: 'footer.contactUs' },
    { href: '/faqs', label: 'footer.faqs' },
    { href: '/blogs', label: 'footer.blogs' },
  ];

  readonly legalLinks: FooterLink[] = [
    { href: '/privacy-policy', label: 'footer.privacyPolicy' },
    { href: '/terms-conditions', label: 'footer.termsConditions' },
  ];

  get isCompact(): boolean {
    return this.variant === 5;
  }

  /** The vendor's support number; a fixed fallback until the web template loads. */
  get contactMobile(): string {
    return this.siteTemplate.vendor()?.mobile || '(217) 555-0113';
  }

  get contactMobileHref(): string {
    const mobile = this.siteTemplate.vendor()?.mobile;
    // The vendor's 10-digit mobile has no country code; the fallback keeps its own number.
    return mobile ? 'tel:91' + mobile.replace(/\D/g, '') : 'tel:2175550113';
  }

  /** The vendor's email; '' (row hidden) until the store has filled one in. */
  get contactEmail(): string {
    return this.siteTemplate.vendor()?.email || '';
  }

  get contactEmailHref(): string {
    return 'mailto:' + this.contactEmail;
  }

  /** The vendor's address; '' (row hidden) until the store has filled one in. */
  get contactAddress(): string {
    const v = this.siteTemplate.vendor();
    return [v?.addressLine, v?.city, v?.state, v?.pincode].filter(Boolean).join(', ');
  }
}
