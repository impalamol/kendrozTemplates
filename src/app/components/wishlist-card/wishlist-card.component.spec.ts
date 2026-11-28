import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WishlistCardComponent } from './wishlist-card.component';
import { WishlistEmptyComponent } from '../wishlist-empty/wishlist-empty.component';

function card(item: any, variant: number) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(WishlistCardComponent);
  fixture.componentRef.setInput('item', item);
  fixture.componentRef.setInput('variant', variant);
  fixture.detectChanges();
  return { fixture, component: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

const ring = { id: 7, name: 'Filigree Ring', slug: 'filigree-ring', image: '', salePrice: 400, regularPrice: 500, rating: 4.5 };

describe('WishlistCardComponent', () => {
  it.each([
    [1, '.wishCard1'],
    [2, '.wishCard2'],
    [3, '.wishCard3'],
    [4, '.wishCard4'],
  ])('shows design %i', (variant, root) => {
    const { el } = card(ring, variant);
    expect(el.querySelector(root)).not.toBeNull();
    expect(el.querySelector('h3 a')?.getAttribute('href')).toBe('/product/filigree-ring');
    expect(el.textContent).toContain('₹400');
  });

  it('falls back to design 1 for a variant with no design', () => {
    const { el } = card(ring, 9);
    expect(el.querySelector('.wishCard1')).not.toBeNull();
  });

  it('shows the discount and the struck-through regular price only when discounted', () => {
    const { el, component } = card(ring, 1);
    expect(component.discountPercent).toBe(20);
    expect(el.querySelector('.wishCardDiscount')?.textContent?.trim()).toBe('20% OFF');
    expect(el.querySelector('.wishCardPriceOld')?.textContent?.trim()).toBe('₹500');
    TestBed.resetTestingModule();

    const plain = card({ ...ring, regularPrice: 400 }, 1);
    expect(plain.el.querySelector('.wishCardDiscount')).toBeNull();
    expect(plain.el.querySelector('.wishCardPriceOld')).toBeNull();
  });

  it('shows the initial when the item has no picture', () => {
    const { el } = card(ring, 1);
    expect(el.querySelector('.wishCardInitial')?.textContent?.trim()).toBe('F');
  });

  it('asks the page to remove the item or add it to the cart', () => {
    const { el, component } = card(ring, 2);
    const removed = vi.fn();
    const added = vi.fn();
    component.remove.subscribe(removed);
    component.addToCart.subscribe(added);

    el.querySelector<HTMLButtonElement>('.wishCardRemove')!.click();
    el.querySelector<HTMLButtonElement>('.wishCardCart')!.click();

    expect(removed).toHaveBeenCalledTimes(1);
    expect(added).toHaveBeenCalledTimes(1);
  });

  it('disables its buttons while the item is being removed', () => {
    const { el } = card({ ...ring, __removing: true }, 1);
    expect(el.querySelector<HTMLButtonElement>('.wishCardRemove')!.disabled).toBe(true);
    expect(el.querySelector<HTMLButtonElement>('.wishCardCart')!.disabled).toBe(true);
  });

  it('keeps design 4\'s rating slot (hidden) when there is no rating', () => {
    const { el } = card({ ...ring, rating: 0 }, 4);
    const slot = el.querySelector('.wishCardRating');
    expect(slot).not.toBeNull();
    expect(slot!.classList.contains('isEmpty')).toBe(true);
  });
});

describe('WishlistEmptyComponent', () => {
  function empty(variant: number) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(WishlistEmptyComponent);
    fixture.componentRef.setInput('variant', variant);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it.each([
    [1, '.wishEmpty1'],
    [2, '.wishEmpty2'],
    [3, '.wishEmpty3'],
    [4, '.wishEmpty4'],
  ])('shows design %i with a link back to the products', (variant, root) => {
    const el = empty(variant);
    expect(el.querySelector(root)).not.toBeNull();
    expect(el.textContent).toContain('Your Wishlist Is Empty');
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/product');
  });

  it('falls back to design 1 for a variant with no design', () => {
    expect(empty(0).querySelector('.wishEmpty1')).not.toBeNull();
  });
});
