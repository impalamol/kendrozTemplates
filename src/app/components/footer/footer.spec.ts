import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { FooterComponent } from './footer.component';
import { VariantConfigService } from '../../variant-config.service';
import { AboutStore } from '../../pages/custom/abouts/abouts.store';

// ---------------------------------------------------------------------------
// Follow Us: the About record's social links
// ---------------------------------------------------------------------------

describe('FooterComponent social links', () => {
  async function render(variant: 2 | 4, about: Record<string, unknown> | null) {
    const loadList = vi.fn();
    TestBed.configureTestingModule({
      imports: [FooterComponent, RouterTestingModule],
      providers: [{
        provide: AboutStore,
        useValue: { list: { entities: signal(about ? [about] : []) }, loadList },
      }],
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(FooterComponent);
    fixture.componentRef.setInput('variant', variant);
    fixture.detectChanges();
    return { el: fixture.nativeElement as HTMLElement, loadList };
  }

  it('links only the networks the About record has, opening them in a new tab', async () => {
    const { el, loadList } = await render(2, {
      isActive: true,
      linkedinUrl: 'https://www.linkedin.com/company/webappzap',
      twitterUrl: null,
      facebookUrl: 'facebook.com/webappzap',
      instagramUrl: 'null',
    });
    expect(loadList).toHaveBeenCalled();
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.footerSocial a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'https://www.linkedin.com/company/webappzap',
      'https://facebook.com/webappzap',
    ]);
    expect(links[0].getAttribute('target')).toBe('_blank');
    expect(links[1].getAttribute('data-network')).toBe('facebook');
  });

  it('hides Follow Us when the About record has no social links', async () => {
    const { el } = await render(4, { isActive: true, linkedinUrl: '' });
    expect(el.querySelector('.footerSocial')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>;
  let component: FooterComponent;
  let el: HTMLElement;

  async function setup(footerMove = false, variant: 1 | 2 | 3 | 4 = 1, siteTemplate?: Partial<VariantConfigService>) {
    TestBed.configureTestingModule({
      imports: [FooterComponent, RouterTestingModule],
      providers: siteTemplate ? [{ provide: VariantConfigService, useValue: siteTemplate }] : [],
    });
    await TestBed.compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('footerMove', footerMove);
    fixture.componentRef.setInput('variant', variant);
    fixture.detectChanges();
    el = fixture.nativeElement as HTMLElement;
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ─── component creation ───────────────────────────────────────────────────

  describe('component creation', () => {
    it('should create', async () => {
      await setup();
      expect(component).toBeTruthy();
    });
  });

  // ─── default properties ───────────────────────────────────────────────────

  describe('default properties', () => {
    it('footerMove defaults to false', async () => {
      await setup();
      expect(component.footerMove).toBe(false);
    });

    it('variant defaults to 1', async () => {
      await setup();
      expect(component.variant).toBe(1);
    });

    it('currentYear equals the current calendar year', async () => {
      await setup();
      expect(component.currentYear).toBe(new Date().getFullYear());
    });

    it('currentYear is a number', async () => {
      await setup();
      expect(typeof component.currentYear).toBe('number');
    });
  });

  // ─── @Input footerMove ────────────────────────────────────────────────────

  describe('@Input footerMove', () => {
    it('accepts true via input binding', async () => {
      await setup(true);
      expect(component.footerMove).toBe(true);
    });

    it('accepts false via input binding', async () => {
      await setup(false);
      expect(component.footerMove).toBe(false);
    });
  });

  // ─── template rendering (variant 1) ───────────────────────────────────────

  describe('template rendering (variant 1)', () => {
    it('renders a <footer> element', async () => {
      await setup();
      expect(el.querySelector('footer')).not.toBeNull();
    });

    it('renders the copyright year in the page', async () => {
      await setup();
      const copyright = el.querySelector('.footerBottom');
      expect(copyright?.textContent).toContain(new Date().getFullYear().toString());
    });

    it('renders the copyright section', async () => {
      await setup();
      expect(el.querySelector('.footerBottom')).not.toBeNull();
    });

    it('renders the company name in the copyright', async () => {
      await setup();
      const copyright = el.querySelector('.footerBottom');
      expect(copyright?.textContent).toContain('Kendroz');
    });

    it('renders the nav columns', async () => {
      await setup();
      const headings = Array.from(el.querySelectorAll('.footerHeading')).map(h => h.textContent?.trim());
      expect(headings).toContain('Shop');
      expect(headings).toContain('Company');
      expect(headings).toContain('Quick Links');
      expect(headings).toContain('Support');
    });

    it('renders the phone contact link', async () => {
      await setup();
      const phoneLink = el.querySelector('a[href="tel:2175550113"]');
      expect(phoneLink).not.toBeNull();
    });

    it('hides the email link until the store has an email', async () => {
      await setup();
      expect(el.querySelector('a[href^="mailto:"]')).toBeNull();
    });

    it('renders the footer logo with the vendor name', async () => {
      await setup();
      const logo = el.querySelector('.footerBrandText');
      expect(logo).not.toBeNull();
      expect(logo?.textContent).toContain('Kendroz');
    });
  });

  // ─── @Input variant ────────────────────────────────────────────────────────

  describe('@Input variant', () => {
    it('variant 2 renders the dark layout with a logo wrap', async () => {
      await setup(false, 2);
      expect(el.querySelector('footer.footer2')).not.toBeNull();
      expect(el.querySelector('.footerBrandText')?.textContent).toContain('Kendroz');
    });

    it('variant 3 renders the brand-band layout', async () => {
      await setup(false, 3);
      expect(el.querySelector('footer.footer3')).not.toBeNull();
    });

    it('variant 4 renders the newsletter layout', async () => {
      await setup(false, 4);
      expect(el.querySelector('footer.footer4')).not.toBeNull();
      expect(el.querySelector('.footerNewsletterForm')).not.toBeNull();
    });
  });

  // ─── logo image ───────────────────────────────────────────────────────────

  describe('when the web template has a logo', () => {
    const logoUrl = 'https://api.example.com/ImportFiles/WebTemplate/logo.png';
    const siteTemplate = {
      logoUrl: signal<string | null>(logoUrl),
      vendorName: signal<string | null>('Acme Store'),
      vendor: signal(null),
    } as unknown as Partial<VariantConfigService>;

    const variants = [1, 2, 3, 4].map((variant) => ({ variant: variant as 1 | 2 | 3 | 4, image: '.footerLogo', text: '.footerBrandText' }));

    for (const { variant, image, text } of variants) {
      it(`variant ${variant} renders the logo image instead of the vendor name`, async () => {
        await setup(false, variant, siteTemplate);
        const img = el.querySelector<HTMLImageElement>(image);
        expect(img).not.toBeNull();
        expect(img?.getAttribute('src')).toBe(logoUrl);
        expect(img?.getAttribute('alt')).toBe('Acme Store');
        expect(el.querySelector(text)).toBeNull();
      });
    }
  });
});
