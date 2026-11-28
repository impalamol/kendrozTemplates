import { ChangeDetectorRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { of, throwError } from 'rxjs';
import { BaseService } from '../../../../sharedBase/baseService';
import { HelperService } from '../../../../shared/helperService';
import { WishListsListComponent } from './wishLists-list.component';
import { WishListsService } from '../wishLists.service';
import { WishListStore } from '../wishLists.store';
import { CartsService } from '../../carts/carts.service';
import { LoginStore } from '../../../../components/auth-system/login.store';
import { VariantStore } from '../../../../variant.store';

// The wishlist API returns the saved products, each with the wishlist row's id as wishlistId.
const wishRows = () => [
  { id: 101, wishlistId: 1, name: 'Water Filter', slug: 'water-filter', image: '', salePrice: 800, regularPrice: 1000, minQty: 1 },
  { id: 102, wishlistId: 2, name: 'Cartridge', slug: 'cartridge', image: '', salePrice: 150, regularPrice: 150, minQty: 5 },
];

function fakeListStore(entities: any[]) {
  return {
    list: {
      entities: signal(entities),
      dataStatus: signal('Loaded'),
      loading: signal(false),
      tableSearch: signal(undefined),
      search: signal(undefined),
    },
    loadList: vi.fn(),
    reloadList: vi.fn(),
    clearList: vi.fn(),
    setListSearch: vi.fn(),
    clearListSearch: vi.fn(),
    setTableSearch: vi.fn(),
    setRoleCondition: vi.fn(),
  };
}

function setup(rows: any[] = wishRows(), layouts: { wishlistCard?: number; wishlistEmpty?: number } = {}) {
  const store = fakeListStore(rows);
  const wishListsService = { deleteWatchlist: vi.fn(() => of({})) };
  const cartsService = { cartQuantityUpdate: vi.fn(() => of({})) };
  const variantStore = {
    load: vi.fn(),
    wishlistCard: signal(layouts.wishlistCard ?? 1),
    wishlistEmpty: signal(layouts.wishlistEmpty ?? 1),
  };
  const loginStore = {
    loginInfo: {
      isUserLoggedIn: () => true,
      userInfo: () => ({ userInfo: [{ id: 1, name: 'Test User' }] }),
    },
  };

  TestBed.configureTestingModule({
    providers: [
      MessageService,
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: WishListStore, useValue: store },
      { provide: WishListsService, useValue: wishListsService },
      { provide: CartsService, useValue: cartsService },
      { provide: VariantStore, useValue: variantStore },
      { provide: LoginStore, useValue: loginStore },
    ],
  });
  BaseService.setHelperService(TestBed.inject(HelperService));

  const fixture = TestBed.createComponent(WishListsListComponent);
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const el = fixture.nativeElement as HTMLElement;
  const messages = TestBed.inject(MessageService);
  vi.spyOn(messages, 'add');
  // Zoneless: a direct method call does not mark the view dirty the way a click does.
  const render = () => {
    fixture.debugElement.injector.get(ChangeDetectorRef).markForCheck();
    fixture.detectChanges();
  };
  return { fixture, component, el, render, store, wishListsService, cartsService, variantStore, messages };
}

// The template's orderby pipe sorts wishListData in place (newest first): find an item by its id.
const item = (component: WishListsListComponent, id: number) => component.wishListData.find((r: any) => r.id === id);

describe('WishListsListComponent - loading', () => {
  it('loads the signed-in customer\'s wishlist and the layout config', () => {
    const { component, store, variantStore } = setup();

    expect(store.setListSearch).toHaveBeenCalledWith({ AppUserId: 1 });
    expect(store.loadList).toHaveBeenCalled();
    expect(variantStore.load).toHaveBeenCalled();
    expect(component.wishListData.length).toBe(2);
  });

  it('works on copies of the store\'s rows, so an item can be marked while it is removed', () => {
    const rows = wishRows();
    const { component } = setup(rows);

    expect(item(component, 101)).not.toBe(rows[0]);
    expect(item(component, 101)).toEqual(rows[0]);
  });
});

describe('WishListsListComponent - layouts', () => {
  it.each([
    [1, '.wishCard1'],
    [2, '.wishCard2'],
    [3, '.wishCard3'],
    [4, '.wishCard4'],
  ])('shows every item in card design %i', (variant, root) => {
    const { el } = setup(wishRows(), { wishlistCard: variant });

    expect(el.querySelectorAll(`app-wishlist-card ${root}`).length).toBe(2);
    expect(el.textContent).toContain('Water Filter');
    expect(el.textContent).toContain('Cartridge');
  });

  it('shows the empty-wishlist design when nothing is saved', () => {
    const { el } = setup([], { wishlistEmpty: 3 });

    expect(el.querySelector('app-wishlist-card')).toBeNull();
    expect(el.querySelector('app-wishlist-empty .wishEmpty3')).not.toBeNull();
  });
});

describe('WishListsListComponent - add to cart', () => {
  it('adds the product\'s minimum order quantity to the cart', () => {
    const { component, cartsService, messages } = setup();

    component.addToCart(item(component, 102));

    expect(cartsService.cartQuantityUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ productId: 102, qty: 5, minQty: 5, totalAmount: 750, appUserId: 1 }), 'add');
    expect(item(component, 102).__addingToCart).toBe(false);
    expect(messages.add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success', summary: 'Added to Cart' }));
  });

  it('runs from the card\'s Add To Cart button', () => {
    const { el, cartsService } = setup([wishRows()[0]]);

    el.querySelector<HTMLButtonElement>('.wishCardCart')!.click();

    expect(cartsService.cartQuantityUpdate).toHaveBeenCalledWith(expect.objectContaining({ productId: 101, qty: 1 }), 'add');
  });

  it('shows the API message when adding fails', () => {
    const { component, cartsService, messages } = setup();
    cartsService.cartQuantityUpdate.mockReturnValue(throwError(() => ({ status: 400, error: { errors: [{ message: 'Out of stock' }] } })));

    component.addToCart(item(component, 101));

    expect(item(component, 101).__addingToCart).toBe(false);
    expect(messages.add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'error', detail: 'Out of stock' }));
  });
});

describe('WishListsListComponent - remove', () => {
  it('removes the item by its wishlist id and reloads the wishlist', () => {
    const { component, wishListsService, store, render, el } = setup();

    component.removeItem(item(component, 101));
    render();

    expect(wishListsService.deleteWatchlist).toHaveBeenCalledWith({ wishlistId: 1 }, 1);
    expect(component.wishListData.map((r: any) => r.id)).toEqual([102]);
    expect(store.reloadList).toHaveBeenCalled();
    expect(el.querySelectorAll('app-wishlist-card').length).toBe(1);
  });

  it('runs from the card\'s remove button', () => {
    const { el, wishListsService } = setup([wishRows()[0]]);

    el.querySelector<HTMLButtonElement>('.wishCardRemove')!.click();

    expect(wishListsService.deleteWatchlist).toHaveBeenCalledWith({ wishlistId: 1 }, 1);
  });

  it('keeps the item and says why when removing fails', () => {
    const { component, wishListsService, messages } = setup();
    wishListsService.deleteWatchlist.mockReturnValue(throwError(() => ({ status: 500 })));

    component.removeItem(item(component, 101));

    expect(component.wishListData.length).toBe(2);
    expect(item(component, 101).__removing).toBe(false);
    expect(messages.add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'error' }));
  });
});

describe('WishListsListComponent - dialogs', () => {
  it('names the dialog headers', () => {
    const { component } = setup();
    expect(component.getDialogHeaderText({}, 'pop_edit')).toBe('Edit WishList');
    expect(component.getDialogHeaderText({}, 'pop_add')).toBe('Add new WishList');
    expect(component.getDialogHeaderText({}, 'pop_view')).toBe('View WishList');
  });
});
