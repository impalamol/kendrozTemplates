import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ProductsCardComponent } from './products-card.component';
import { LoginStore } from '../auth-system/login.store';
import { CartsService } from '../../pages/custom/carts/carts.service';
import { WishListStore } from '../../pages/custom/wishLists/wishLists.store';
import { WishListsService } from '../../pages/user/wishLists/wishLists.service';
import { BaseService } from '../../sharedBase/baseService';
import { HelperService } from '../../shared/helperService';

function setup(item: Record<string, unknown>, cartQuantityUpdate = vi.fn(() => of({ success: true }))) {
  const messageService = { add: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: CartsService, useValue: { cartQuantityUpdate } },
      { provide: MessageService, useValue: messageService },
      { provide: WishListsService, useValue: {} },
      {
        provide: WishListStore,
        useValue: { list: { entities: signal([]) }, setListSearch: vi.fn(), reloadList: vi.fn() },
      },
      {
        provide: LoginStore,
        useValue: { loginInfo: { isUserLoggedIn: () => true, userInfo: () => ({ userInfo: [{ id: 7 }] }) } },
      },
    ],
  });
  BaseService.setHelperService(TestBed.inject(HelperService));

  const fixture = TestBed.createComponent(ProductsCardComponent);
  fixture.componentRef.setInput('item', item);
  fixture.detectChanges();
  return { fixture, component: fixture.componentInstance, cartQuantityUpdate, messageService };
}

describe('ProductsCardComponent add to cart', () => {
  it('adds one unit and tells the header when the product has no minimum quantity', () => {
    const { component, cartQuantityUpdate, messageService } = setup({ id: 3, name: 'Filter', salePrice: 100 });
    const changes: unknown[] = [];
    BaseService.helperService.dataChange.subscribe((c) => changes.push(c));

    component.addToCart(component.item);

    expect(cartQuantityUpdate).toHaveBeenCalledTimes(1);
    const [payload] = cartQuantityUpdate.mock.calls[0] as unknown as [Record<string, unknown>];
    expect(payload).toMatchObject({ productId: 3, qty: 1, minQty: 1, totalAmount: 100, appUserId: 7 });
    expect(changes).toContain('cart-change');
    expect(messageService.add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success' }));
  });

  it('adds the minimum order quantity, as the product page does', () => {
    const { component, cartQuantityUpdate } = setup({ id: 4, name: 'Cartridge', salePrice: 10, minQty: 5 });

    component.addToCart(component.item);

    const [payload] = cartQuantityUpdate.mock.calls[0] as unknown as [Record<string, unknown>];
    expect(payload).toMatchObject({ qty: 5, minQty: 5, totalAmount: 50 });
  });

  it('shows the API message and leaves the header alone when the add fails', () => {
    const failing = vi.fn(() => throwError(() => ({ status: 400, error: { errors: [{ message: 'Not available' }] } })));
    const { component, messageService } = setup({ id: 3, name: 'Filter', salePrice: 100 }, failing);
    const changes: unknown[] = [];
    BaseService.helperService.dataChange.subscribe((c) => changes.push(c));

    component.addToCart(component.item);

    expect(changes).not.toContain('cart-change');
    expect(messageService.add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'error', detail: 'Not available' }));
    expect(component.loading).toBe(false);
  });
});
