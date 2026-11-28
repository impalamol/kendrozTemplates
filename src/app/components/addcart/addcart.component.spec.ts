import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { MessageService } from 'primeng/api';
import { AddCartComponent } from './addcart.component';
import { LoginStore } from '../auth-system/login.store';
import { CartsService } from '../../pages/custom/carts/carts.service';
import { BaseService } from '../../sharedBase/baseService';
import { HelperService } from '../../shared/helperService';

function setup(cartsService: { cartQuantityUpdate: ReturnType<typeof vi.fn> }, product: Record<string, unknown>) {
  const messageService = { add: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      { provide: CartsService, useValue: cartsService },
      { provide: MessageService, useValue: messageService },
      {
        provide: LoginStore,
        useValue: { loginInfo: { isUserLoggedIn: () => true, userInfo: () => ({ userInfo: [{ id: 7 }] }) } },
      },
    ],
  });
  BaseService.setHelperService(TestBed.inject(HelperService));

  const fixture = TestBed.createComponent(AddCartComponent);
  fixture.componentRef.setInput('productData', product);
  fixture.detectChanges();
  return { fixture, component: fixture.componentInstance, messageService };
}

describe('AddCartComponent', () => {
  const product = { id: 3, name: 'Filter', slug: 'filter', salePrice: 100, regularPrice: 120, minQty: 2 };

  afterEach(() => vi.useRealTimers());

  it('leaves no timer running for a logged-in user (it used to re-arm a 500ms poll forever)', () => {
    vi.useFakeTimers();
    setup({ cartQuantityUpdate: vi.fn() }, { ...product });

    vi.advanceTimersByTime(5000);

    expect(vi.getTimerCount()).toBe(0);
  });

  it('starts at the minimum order quantity', () => {
    const { component } = setup({ cartQuantityUpdate: vi.fn() }, { ...product });

    expect(component.productData.qty).toBe(2);
  });

  it('adds the chosen quantity to the cart, tells the header, and shows a toast', () => {
    const cartQuantityUpdate = vi.fn(() => of({ success: true }));
    const { component, messageService } = setup({ cartQuantityUpdate }, { ...product });
    const changes: unknown[] = [];
    BaseService.helperService.dataChange.subscribe((c) => changes.push(c));

    component.addToCart(component.productData, 'add'); // + minQty -> 4
    component.addToCart(component.productData, 'submit');

    expect(cartQuantityUpdate).toHaveBeenCalledTimes(1);
    const [payload, type] = cartQuantityUpdate.mock.calls[0] as unknown as [Record<string, unknown>, string];
    expect(type).toBe('add');
    expect(payload).toMatchObject({ productId: 3, qty: 4, appUserId: 7, totalAmount: 400 });
    expect(changes).toContain('cart-change');
    expect(messageService.add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success' }));
    expect(component.loading).toBe(false);
  });

  it('keeps the header unchanged and reports the failure when the API rejects the add', () => {
    const cartQuantityUpdate = vi.fn(() => throwError(() => ({ status: 500, error: { errors: [{ message: 'Out of stock' }] } })));
    const { component, messageService } = setup({ cartQuantityUpdate }, { ...product });
    const changes: unknown[] = [];
    BaseService.helperService.dataChange.subscribe((c) => changes.push(c));

    component.addToCart(component.productData, 'submit');

    expect(changes).not.toContain('cart-change');
    expect(messageService.add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'error', detail: 'Out of stock' }));
    expect(component.loading).toBe(false);
  });

  it('Buy Now adds to the cart and opens the cart page', () => {
    const cartQuantityUpdate = vi.fn(() => of({ success: true }));
    const { component } = setup({ cartQuantityUpdate }, { ...product });
    const navigate = vi.spyOn(component.helperService, 'routeNavigate').mockImplementation(() => undefined);

    component.buyNow(component.productData);

    expect(cartQuantityUpdate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('carts');
  });
});
