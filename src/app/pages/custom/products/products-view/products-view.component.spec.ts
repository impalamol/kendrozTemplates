import { ChangeDetectorRef, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PlatformLocation } from '@angular/common';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { BehaviorSubject, of } from 'rxjs';
import { ProductsViewComponent } from './products-view.component';
import { ProductsService } from '../products.service';
import { ProductStore } from '../products.store';

const IMG1 = 'https://api-base.wazl.in/ImportFiles/ImageDocument/Samsung Galaxy S25_front.jpg';
const IMG2 = 'https://api-base.wazl.in/ImportFiles/ImageDocument/Samsung Galaxy S25_back.jpg';
const VIDEO = 'https://api-base.wazl.in/ImportFiles/ImageDocument/Samsung Galaxy S25_video1.mp4';

function setup(image: string | null = `${IMG1},${VIDEO},${IMG2}`, extra: object = {}) {
  const product = signal<any>({ id: 1, name: 'Galaxy S25', slug: 'galaxy-s25', image, ...extra });
  const status = signal('loaded');
  // The URL's product id: a variant switch navigates to the variant's own URL.
  const params = new BehaviorSubject(convertToParamMap({ id: 'galaxy-s25' }));
  const store = {
    item: { value: product, dataStatus: status },
    list: { entities: signal([]), dataStatus: signal('') },
    loadList: vi.fn(),
    getItem: vi.fn(),
  };
  const service = {
    getProductRelatedDataById: vi.fn(() => of([])),
    getProductVariableMapperData: vi.fn(() => of([])),
  };

  TestBed.configureTestingModule({
    providers: [
      // The page rewrites /product/<id> to /product/<slug>; give that navigation somewhere to land.
      provideRouter([{ path: 'product/:id', children: [] }]),
      // The cart / wishlist / reviews children load their own data; requests just stay pending here.
      provideHttpClient(),
      provideHttpClientTesting(),
      MessageService,
      ConfirmationService,
      { provide: ProductStore, useValue: store },
      { provide: ProductsService, useValue: service },
      { provide: ActivatedRoute, useValue: { paramMap: params } },
    ],
  });

  const fixture = TestBed.createComponent(ProductsViewComponent);
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const el = fixture.nativeElement as HTMLElement;
  // Zoneless: a direct method call does not mark the view dirty the way a click or key handler does.
  const render = () => {
    fixture.debugElement.injector.get(ChangeDetectorRef).markForCheck();
    fixture.detectChanges();
  };
  const viewer = () => el.querySelector<HTMLElement>('.mediaViewer');
  return { fixture, component, el, render, viewer, product, status, params, store };
}

afterEach(() => {
  document.body.style.overflow = '';
});

describe('ProductsViewComponent - gallery', () => {
  // The gallery layout comes from variant-config.json; with no config loaded it is layout 1 (thumbnails + main picture).
  it('shows every picture and video of Product.image in the product gallery, in order', () => {
    const { el } = setup();

    const gallery = el.querySelector('app-product-gallery')!;
    const thumbs = Array.from(gallery.querySelectorAll('.galleryThumb'));
    expect(thumbs.length).toBe(3);
    expect(thumbs[0].querySelector('img')?.getAttribute('src')).toBe(IMG1);
    expect(thumbs[1].querySelector('video')?.getAttribute('src')).toBe(VIDEO + '#t=0.5');
    expect(thumbs[1].querySelector('.galleryVideoBadge')).not.toBeNull();
    expect(thumbs[2].querySelector('img')?.getAttribute('src')).toBe(IMG2);
    expect(gallery.querySelector('.galleryMain .galleryOpen img')?.getAttribute('src')).toBe(IMG1);
  });

  it('shows the initial letter when the product has no picture', () => {
    const { el } = setup(null);
    expect(el.querySelector('app-product-gallery .galleryInitial')?.textContent?.trim()).toBe('G');
    expect(el.querySelectorAll('.galleryOpen').length).toBe(0);
  });

  it('opens the picture chosen in the gallery full screen and stops the page from scrolling behind it', () => {
    const { el, render, viewer } = setup();

    el.querySelectorAll<HTMLButtonElement>('.galleryThumb')[2].click();
    render();
    el.querySelector<HTMLButtonElement>('.galleryOpen')!.click();
    render();

    expect(viewer()).not.toBeNull();
    expect(viewer()!.querySelector('.mediaViewerCount')?.textContent?.trim()).toBe('3 / 3');
    expect(viewer()!.querySelector<HTMLImageElement>('img.mediaViewerMedia')?.getAttribute('src')).toBe(IMG2);
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('plays a video with controls in the viewer', () => {
    const { component, render, viewer } = setup();

    component.openViewer(1);
    render();

    const video = viewer()!.querySelector<HTMLVideoElement>('video.mediaViewerMedia');
    expect(video?.getAttribute('src')).toBe(VIDEO);
    expect(video?.hasAttribute('controls')).toBe(true);
  });

  it('moves with the arrows, wrapping around, and with the thumbnails', () => {
    const { component, render, viewer } = setup();
    component.openViewer(0);
    render();

    viewer()!.querySelector<HTMLButtonElement>('.mediaViewerPrev')!.click();
    render();
    expect(component.viewerIndex).toBe(2);

    viewer()!.querySelector<HTMLButtonElement>('.mediaViewerNext')!.click();
    render();
    expect(component.viewerIndex).toBe(0);

    viewer()!.querySelectorAll<HTMLButtonElement>('.viewerThumb')[1].click();
    render();
    expect(component.viewerIndex).toBe(1);
    expect(viewer()!.querySelectorAll('.viewerThumb')[1].classList.contains('isActive')).toBe(true);
  });

  it('answers the keyboard: arrows move, Escape closes and gives the page its scroll back', () => {
    const { component, render, viewer } = setup();
    component.openViewer(0);
    render();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(component.viewerIndex).toBe(1);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(component.viewerIndex).toBe(0);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    render();
    expect(viewer()).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('ignores the keyboard while the viewer is closed', () => {
    const { component } = setup();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(component.viewerIndex).toBe(0);
    expect(component.viewerOpen).toBe(false);
  });

  it('zooms a picture where it is clicked, not a video, and resets the zoom when moving on', () => {
    const { component, render, viewer } = setup();
    component.openViewer(0);
    render();

    const box = viewer()!.querySelector<HTMLElement>('.mediaViewerZoom')!;
    box.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 400, right: 200, bottom: 400, x: 0, y: 0, toJSON: () => ({}) });
    box.dispatchEvent(new MouseEvent('click', { clientX: 50, clientY: 300, bubbles: true }));
    render();
    expect(component.viewerZoomed).toBe(true);
    expect(component.zoomOrigin).toBe('25% 75%');
    expect(box.classList.contains('isZoomed')).toBe(true);

    component.showInViewer(1);
    expect(component.viewerZoomed).toBe(false);
    component.toggleZoom(new MouseEvent('click'));
    expect(component.viewerZoomed).toBe(false); // video
  });

  it('swipes on touch screens', () => {
    const { component } = setup();
    component.openViewer(0);
    const touch = (x: number) => ({ touches: [{ clientX: x }], changedTouches: [{ clientX: x }] }) as unknown as TouchEvent;

    component.swipeStart(touch(300));
    component.swipeEnd(touch(120));
    expect(component.viewerIndex).toBe(1);

    component.swipeStart(touch(100));
    component.swipeEnd(touch(130)); // too short to count
    expect(component.viewerIndex).toBe(1);
  });

  it('closes the viewer and shows the new pictures when another product (variant) loads', () => {
    const { component, product, status, render, el } = setup();
    component.openViewer(1);
    render();

    // What the store does when the variant's page loads.
    status.set('loading');
    render();
    product.set({ id: 2, name: 'Galaxy S25 Blue', slug: 'galaxy-s25-blue', image: IMG2 });
    status.set('loaded');
    render();

    expect(component.viewerOpen).toBe(false);
    expect(component.media).toEqual([IMG2]);
    // A single picture needs no thumbnail strip.
    expect(el.querySelectorAll('.galleryThumb').length).toBe(0);
    expect(el.querySelectorAll('.galleryMain img').length).toBe(1);
    expect(document.body.style.overflow).toBe('');
  });
});

describe('ProductsViewComponent - switching variant', () => {
  // What selectAttribute, the router and the store do when a colour / size is picked.
  function switchTo(t: ReturnType<typeof setup>, slug: string, loaded: object | null) {
    t.component.switchingVariant.set(true);
    t.params.next(convertToParamMap({ id: slug }));
    t.status.set('loading');
    t.render();
    if (loaded) {
      t.product.set(loaded);
      t.status.set('loaded');
      t.render();
    }
  }

  it('keeps the page in place, blurred, while the variant loads', () => {
    const t = setup();
    expect(t.component.scrollKey).toBe('galaxy-s25');

    switchTo(t, 'galaxy-s25-blue', null);

    expect(t.el.querySelector('.productHero')?.classList.contains('isSwitching')).toBe(true);
    expect(t.el.querySelector('.variantLoadingOverlay')).not.toBeNull();
    expect(t.component.scrollKey).toBe('galaxy-s25'); // no jump to the top
    expect(t.el.querySelector('h1')?.textContent).toContain('Galaxy S25'); // the page is still there
  });

  it('shows the variant when it has loaded, still without scrolling to the top', () => {
    const t = setup();

    switchTo(t, 'galaxy-s25-blue', { id: 2, name: 'Galaxy S25 Blue', slug: 'galaxy-s25-blue', image: IMG2 });

    expect(t.component.switchingVariant()).toBe(false);
    expect(t.el.querySelector('.variantLoadingOverlay')).toBeNull();
    expect(t.el.querySelector('h1')?.textContent).toContain('Galaxy S25 Blue');
    expect(t.component.scrollKey).toBe('galaxy-s25');
  });

  it('shows the page again when the variant cannot be loaded', () => {
    const t = setup();

    switchTo(t, 'galaxy-s25-blue', null);
    t.status.set('error');
    t.render();

    expect(t.component.switchingVariant()).toBe(false);
    expect(t.el.querySelector('.variantLoadingOverlay')).toBeNull();
  });

  it('still goes back to the top when another product is opened', () => {
    const t = setup();

    t.params.next(convertToParamMap({ id: 'pixel-9' }));

    expect(t.component.scrollKey).toBe('pixel-9');
  });
});

describe('ProductsViewComponent - variant URL', () => {
  // A product with ProductVariableMapper rows: the mapper data has no slugs, only ids.
  function withVariants() {
    const t = setup(IMG1, { sku: 'IP15-BLK' });
    t.store.list.entities.set([
      { id: 1, slug: 'galaxy-s25' },
      { id: 12, slug: 'iphone-15-ip15-030' },
    ] as any);
    const c = t.component as any;
    c.variantAttributes = [{ label: 'Colour', values: ['Black', 'Blue'] }];
    c.variantOptions = [
      { id: 1, slug: null, sku: 'IP15-BLK', attributes: { Colour: 'Black' } },
      { id: 12, slug: null, sku: 'IP15-BLU', attributes: { Colour: 'Blue' } },
    ];
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    return { ...t, navigate };
  }

  it('goes straight to the variant\'s slug URL, never /product/<id>', () => {
    const { component, navigate } = withVariants();

    component.selectAttribute('Colour', 'Blue');

    expect(navigate).toHaveBeenCalledWith(['/product', 'iphone-15-ip15-030']);
  });

  it('uses the id only for a variant missing from the product list', () => {
    const { component, navigate, store } = withVariants();
    store.list.entities.set([] as any);

    component.selectAttribute('Colour', 'Blue');

    expect(navigate).toHaveBeenCalledWith(['/product', '12']);
  });
});

describe('ProductsViewComponent - sharing and link previews', () => {
  // Same source the page uses (the request's host during server rendering).
  const origin = () => {
    const loc = TestBed.inject(PlatformLocation);
    return loc.protocol + '//' + loc.hostname + (loc.port ? ':' + loc.port : '');
  };
  const meta = (selector: string) => document.head.querySelector<HTMLMetaElement>('meta[' + selector + ']')?.content;

  afterEach(() => {
    document.head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"], meta[name="description"], link[rel="canonical"]').forEach(e => e.remove());
  });

  it('shows a Share button with the product link, name, price text and first picture (not the video)', () => {
    const { component, el } = setup(`${VIDEO},${IMG1}`, { salePrice: 74999 });

    expect(el.querySelector('.productInfoTop app-share-product .shareToggle')).not.toBeNull();
    expect(component.shareData).toEqual({
      url: origin() + '/product/galaxy-s25',
      title: 'Galaxy S25',
      text: 'Check out Galaxy S25 on Kendroz - ₹74,999',
      image: IMG1.replace(/ /g, '%20'),
    });
  });

  it('sets the title and the tags WhatsApp / Facebook / X build the preview card from', () => {
    setup(IMG1, { specifications: '<p>6.2&quot; AMOLED, <b>50MP</b> camera</p>' });

    expect(document.title).toBe('Galaxy S25 | Kendroz');
    expect(meta('property="og:title"')).toBe('Galaxy S25');
    expect(meta('property="og:description"')).toBe('6.2" AMOLED, 50MP camera');
    expect(meta('name="description"')).toBe('6.2" AMOLED, 50MP camera');
    expect(meta('property="og:type"')).toBe('product');
    expect(meta('property="og:url"')).toBe(origin() + '/product/galaxy-s25');
    expect(meta('property="og:image"')).toBe(IMG1.replace(/ /g, '%20'));
    expect(meta('name="twitter:card"')).toBe('summary_large_image');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(origin() + '/product/galaxy-s25');
  });

  it('puts the title and tags of the previous page back when leaving the product', () => {
    document.title = 'Kendroz - Home';
    const desc = document.createElement('meta');
    desc.setAttribute('name', 'description');
    desc.content = 'Home page description';
    document.head.appendChild(desc);

    const { fixture } = setup(IMG1);
    expect(meta('name="description"')).not.toBe('Home page description');

    fixture.destroy();

    expect(document.title).toBe('Kendroz - Home');
    expect(meta('name="description"')).toBe('Home page description');
    expect(meta('property="og:title"')).toBeUndefined();
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
