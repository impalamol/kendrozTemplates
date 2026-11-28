import { ChangeDetectorRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';
import { ShareProductComponent } from './share-product.component';
import { ShareData, absoluteMediaUrl, plainTextSummary, shareTargets, shareText } from './share-links';

const DATA: ShareData = {
  url: 'https://shop.example.com/product/galaxy-s25',
  title: 'Samsung Galaxy S25',
  text: 'Check out Samsung Galaxy S25 on NIRAN - ₹74,999',
  image: 'https://api-base.wazl.in/ImportFiles/ImageDocument/Samsung%20Galaxy%20S25_front.jpg',
};

describe('share links', () => {
  it('builds each network\'s share URL with the product link, text and picture encoded', () => {
    const byKey = Object.fromEntries(shareTargets(DATA).map(t => [t.key, t.href]));

    expect(Object.keys(byKey)).toEqual(['whatsapp', 'facebook', 'x', 'telegram', 'pinterest', 'email']);
    expect(byKey['whatsapp']).toBe('https://wa.me/?text=' + encodeURIComponent(DATA.text + '\n' + DATA.url));
    expect(byKey['facebook']).toBe('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(DATA.url));
    expect(new URL(byKey['x']).searchParams.get('url')).toBe(DATA.url);
    expect(new URL(byKey['telegram']).searchParams.get('text')).toBe(DATA.text);
    expect(new URL(byKey['pinterest']).searchParams.get('media')).toBe(DATA.image);
    expect(byKey['email']).toContain('mailto:?subject=Samsung%20Galaxy%20S25');
  });

  it('leaves Pinterest out when the product has no picture', () => {
    expect(shareTargets({ ...DATA, image: undefined }).map(t => t.key)).not.toContain('pinterest');
  });

  it('words the share text with an Indian-format price, or without one', () => {
    expect(shareText('Galaxy S25', 'NIRAN', 74999)).toBe('Check out Galaxy S25 on NIRAN - ₹74,999');
    expect(shareText('Galaxy S25', 'NIRAN', 0)).toBe('Check out Galaxy S25 on NIRAN');
  });

  it('turns the rich-text specifications into a short plain summary', () => {
    expect(plainTextSummary('<p>6.2&quot; <b>AMOLED</b> &amp; 50MP&nbsp;camera</p><script>x()</script>')).toBe('6.2" AMOLED & 50MP camera');
    const long = plainTextSummary('<p>' + 'word '.repeat(60) + '</p>', 40);
    expect(long.length).toBeLessThanOrEqual(40);
    expect(long.endsWith('…')).toBe(true);
    expect(plainTextSummary(undefined)).toBe('');
  });

  it('encodes spaces in picture URLs for previews', () => {
    expect(absoluteMediaUrl('https://x/Samsung Galaxy S25.jpg')).toBe('https://x/Samsung%20Galaxy%20S25.jpg');
  });
});

describe('ShareProductComponent', () => {
  let shareMock: ReturnType<typeof vi.fn>;
  let coarsePointer = false;

  function setup() {
    TestBed.configureTestingModule({ imports: [ShareProductComponent], providers: [MessageService] });
    const fixture = TestBed.createComponent(ShareProductComponent);
    fixture.componentRef.setInput('data', DATA);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;
    const toast = vi.spyOn(TestBed.inject(MessageService), 'add');
    const render = () => {
      fixture.debugElement.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();
    };
    return { fixture, component, el, toast, render };
  }

  beforeEach(() => {
    coarsePointer = false;
    shareMock = vi.fn(() => Promise.resolve());
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('coarse') ? coarsePointer : false }) as MediaQueryList);
    Object.defineProperty(navigator, 'share', { value: shareMock, configurable: true, writable: true });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete (navigator as any).share;
  });

  it('opens the menu of networks plus Copy link on desktop, without the OS share dialog', async () => {
    const { component, el, render } = setup();

    await component.share();
    render();

    expect(shareMock).not.toHaveBeenCalled();
    const items = Array.from(el.querySelectorAll('.shareMenu .shareItem')).map(i => i.textContent?.trim());
    expect(items).toEqual(['WhatsApp', 'Facebook', 'X', 'Telegram', 'Pinterest', 'Email', 'Copy link']);
    expect(el.querySelector('.shareMenu a[data-network="whatsapp"]')?.getAttribute('target')).toBe('_blank');
    expect(el.querySelector('.shareToggle')?.getAttribute('aria-expanded')).toBe('true');
  });

  it('uses the phone\'s own share sheet on touch devices', async () => {
    coarsePointer = true;
    const { component } = setup();

    await component.share();

    expect(shareMock).toHaveBeenCalledWith({ title: DATA.title, text: DATA.text, url: DATA.url });
    expect(component.menuOpen).toBe(false);
  });

  it('does nothing when the share sheet is closed, and falls back to the menu if it fails', async () => {
    coarsePointer = true;
    const { component } = setup();

    shareMock.mockRejectedValueOnce(new DOMException('cancelled', 'AbortError'));
    await component.share();
    expect(component.menuOpen).toBe(false);

    shareMock.mockRejectedValueOnce(new DOMException('blocked', 'NotAllowedError'));
    await component.share();
    expect(component.menuOpen).toBe(true);
  });

  it('copies the product link and confirms it', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const { component, el, render, toast } = setup();
    await component.share();
    render();

    (el.querySelector('.shareItemCopy') as HTMLButtonElement).click();
    await Promise.resolve();
    await Promise.resolve();
    render();

    expect(writeText).toHaveBeenCalledWith(DATA.url);
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success', summary: 'Link copied' }));
    expect(component.copied).toBe(true);
    expect(component.menuOpen).toBe(false);
  });

  it('closes the menu on a click elsewhere or Escape', async () => {
    const { component } = setup();
    await component.share();
    document.body.click();
    expect(component.menuOpen).toBe(false);

    await component.share();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(component.menuOpen).toBe(false);
  });
});
