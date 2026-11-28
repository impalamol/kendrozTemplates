import { ChangeDetectorRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { of, throwError } from 'rxjs';
import { BaseService } from '../../../../sharedBase/baseService';
import { HelperService } from '../../../../shared/helperService';
import { CartsListComponent } from './carts-list.component';
import { CartsService, DeliveryCheck } from '../carts.service';
import { CartStore } from '../carts.store';
import { ProductStore } from '../../products/products.store';
import { LoginStore } from '../../../../components/auth-system/login.store';
import { BuyOrdersService } from '../../buyOrders/buyOrders.service';
import { BillingAddressesService } from '../../../user/billingAddresses/billingAddresses.service';
import { CouponsService } from '../../../../core/service';
import { VariantStore } from '../../../../variant.store';

// Two lines: 2 x 800 and 1 x 1500 = 3100, GST 18% (9% + 9% in the store's state).
const cartRows = () => [
  { id: 1, name: 'Water Filter', productId: 101, qty: 2, minQty: 1, salePrice: 800, regularPrice: 1000, igst: 18, cgst: 9, sgst: 9, appUserId: 1 },
  { id: 2, name: 'Cartridge', productId: 102, qty: 1, minQty: 1, salePrice: 1500, regularPrice: 2000, igst: 18, cgst: 9, sgst: 9, appUserId: 1 },
];

const addresses = [
  { id: 11, name: 'Home', address: '12 College Road', city: 'Nashik', state: 'Maharashtra', pinCode: '422005', mobile: '9876543210', isDefaultAddress: false },
  { id: 12, name: 'Office', address: '45 MIDC', city: 'Pune', state: 'Maharashtra', pinCode: '411019', mobile: '9876543210', isDefaultAddress: true },
];

function delivery(extra: Partial<DeliveryCheck> = {}): DeliveryCheck {
  return {
    pinCode: '411019', checkEnabled: true, deliverable: true, allDeliverable: true, city: 'Pune', state: 'Maharashtra',
    country: 'India', deliveryDays: 3, supplyType: 'INTRA', sellerStateConfigured: true, message: null,
    items: [{ productId: 101, name: null, deliverable: true, message: null }, { productId: 102, name: null, deliverable: true, message: null }],
    ...extra,
  };
}

// The template's orderby pipe sorts filteredRows in place (newest first): find a line by its id.
const line = (component: CartsListComponent, id: number) => component.filteredRows.find((r: any) => r.id === id) as any;

const save10 = { id: 5, couponCode: 'SAVE10', discountType: 'Percentage', discount: 10, minBill: 0, maxDiscount: 0, isActive: true };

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

interface Options {
  rows?: any[];
  allowCod?: boolean;
  check?: DeliveryCheck;
  /** Cart/ShippingRates: each product's shipping per unit (none listed: free). */
  shippingRates?: { productId: string; shippingAmount: number }[];
}

function setup(options: Options = {}) {
  const cartStore = fakeListStore(options.rows ?? cartRows());
  const cartsService = {
    checkDelivery: vi.fn(() => of(options.check ?? delivery())),
    // The cart page checks the whole cart (delivery + estimated shipping) in one call.
    checkCartDelivery: vi.fn(() => of({ ...(options.check ?? delivery()), shippingAvailable: false, shippingAmount: null, shippingMessage: null })),
    getPaymentOptions: vi.fn(() => of({ allowCodPayment: options.allowCod ?? true })),
    cartQuantityUpdate: vi.fn(() => of({})),
    remove: vi.fn(() => of({})),
    checkCouponUsage: vi.fn(() => of<{ isValid: boolean; message: string | null }>({ isValid: true, message: null })),
    shippingRates: vi.fn(() => of(options.shippingRates ?? [])),
  };
  const couponsService = {
    getAll: vi.fn((search: any) => of({ data: search?.CouponCode ? [save10].filter(c => c.couponCode === search.CouponCode) : [save10] })),
  };
  const billingAddressesService = {
    getAll: vi.fn(() => of({ data: addresses })),
    add: vi.fn((a: any) => of({ data: { ...a, id: 99 } })),
    update: vi.fn((a: any) => of({ data: a })),
  };
  const buyOrdersService = {
    placeOrder: vi.fn(() => of({ order: { id: 500, orderId: 'ORD-500' } })),
    initiateRazorpay: vi.fn(() => of({})),
    verifyRazorpayPayment: vi.fn(() => of({})),
    downloadInvoice: vi.fn(() => of(new Blob())),
  };
  const productStore = { clearList: vi.fn(), clearItem: vi.fn() };
  const variantStore = {
    load: vi.fn(),
    cartItem: signal(1),
    cartLayout: signal(1),
    orderSummary: signal(1),
    cartEmpty: signal(1),
    voucherForm: signal(1),
    deliveryCheck: signal(1),
    checkoutStepper: signal(1),
    addressList: signal(1),
    paymentOptions: signal(1),
  };
  const loginStore = {
    loginInfo: {
      isUserLoggedIn: () => true,
      userInfo: () => ({ userInfo: [{ id: 1, name: 'Test User', mobile: '9876543210' }] }),
    },
  };

  TestBed.configureTestingModule({
    providers: [
      MessageService,
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: CartStore, useValue: cartStore },
      { provide: CartsService, useValue: cartsService },
      { provide: CouponsService, useValue: couponsService },
      { provide: BillingAddressesService, useValue: billingAddressesService },
      { provide: BuyOrdersService, useValue: buyOrdersService },
      { provide: ProductStore, useValue: productStore },
      { provide: VariantStore, useValue: variantStore },
      { provide: LoginStore, useValue: loginStore },
    ],
  });
  BaseService.setHelperService(TestBed.inject(HelperService));

  const fixture = TestBed.createComponent(CartsListComponent);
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
  return { fixture, component, el, render, cartStore, cartsService, couponsService, billingAddressesService, buyOrdersService, productStore, messages };
}

describe('CartsListComponent - loading the cart', () => {
  it('loads the signed-in customer\'s cart, addresses, coupons and payment options', () => {
    const { component, cartStore, billingAddressesService, couponsService, cartsService } = setup();

    expect(cartStore.setListSearch).toHaveBeenCalledWith({ AppUserId: 1 });
    expect(cartStore.loadList).toHaveBeenCalled();
    expect(billingAddressesService.getAll).toHaveBeenCalledWith({ AppUserId: 1 });
    expect(couponsService.getAll).toHaveBeenCalledWith({ IsActive: true });
    expect(cartsService.getPaymentOptions).toHaveBeenCalled();
    expect(component.filteredRows.length).toBe(2);
  });

  it('selects the default address and checks delivery to it', () => {
    const { component, cartsService } = setup();

    expect(component.selectedAddress?.id).toBe(12);
    expect(cartsService.checkCartDelivery).toHaveBeenCalledWith('411019', 'Maharashtra');
    expect(component.delivery?.supplyType).toBe('INTRA');
  });

  it('works on copies of the store\'s rows, so a line can be changed', () => {
    const rows = cartRows();
    const { component } = setup({ rows });

    expect(line(component, 1)).not.toBe(rows[0]);
    expect(line(component, 1)).toEqual(rows[0]);
  });
});

describe('CartsListComponent - totals', () => {
  it('adds up the lines, ships free when no product has a shipping rate and splits GST into CGST + SGST in the store\'s state', () => {
    const { component } = setup();

    expect(component.subtotal).toBe(3100);
    expect(component.shipping).toBe(0);
    // 9% + 9% of 1600 and of 1500
    expect(component.gstRows).toEqual([{ label: 'CGST (9%)', amount: 279 }, { label: 'SGST (9%)', amount: 279 }]);
    expect(component.gstTotal).toBe(558);
    expect(component.total).toBe(3658);
  });

  it('charges IGST for another state', () => {
    const { component } = setup({ check: delivery({ supplyType: 'INTER' }) });

    expect(component.gstRows).toEqual([{ label: 'IGST (18%)', amount: 558 }]);
    expect(component.total).toBe(3658);
  });

  it('charges each product\'s shipping per unit, times its quantity, fetching the rates once', () => {
    const { component, cartsService } = setup({ shippingRates: [{ productId: '101', shippingAmount: 40 }, { productId: '102', shippingAmount: 25 }] });

    expect(cartsService.shippingRates).toHaveBeenCalledWith(['101', '102']);
    // 2 x 40 + 1 x 25, with no GST on shipping
    expect(component.shipping).toBe(105);
    expect(component.total).toBe(3100 + 105 + 558);
  });

  it('treats a product the API returns no rate for as free to ship', () => {
    const { component } = setup({ shippingRates: [{ productId: '102', shippingAmount: 25 }] });

    expect(component.shipping).toBe(25);
  });
});

describe('CartsListComponent - quantity and removal', () => {
  it('changes a line by its minimum quantity and saves it', () => {
    const { component, cartsService } = setup({ rows: [{ ...cartRows()[0], qty: 2, minQty: 2 }] });
    const row = line(component, 1);

    component.changeQty(row, 'add');

    expect(row.qty).toBe(4);
    expect(component.subtotal).toBe(3200);
    expect(cartsService.cartQuantityUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ productId: 101, qty: 2, salePrice: 800 }), 'update');
  });

  it('never goes below the minimum quantity', () => {
    const { component, cartsService } = setup({ rows: [{ ...cartRows()[0], qty: 2, minQty: 2 }] });
    const row = line(component, 1);

    component.changeQty(row, 'remove');

    expect(row.qty).toBe(2);
    expect(cartsService.cartQuantityUpdate).not.toHaveBeenCalled();
  });

  it('puts the quantity back and says why when the API refuses', () => {
    const { component, cartsService, messages } = setup();
    cartsService.cartQuantityUpdate.mockReturnValue(throwError(() => ({ status: 400, error: { errors: [{ message: 'Only 2 in stock' }] } })));
    const row = line(component, 1);

    component.changeQty(row, 'add');

    expect(row.qty).toBe(2);
    expect(component.subtotal).toBe(3100);
    expect(messages.add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'error', detail: 'Only 2 in stock' }));
  });

  it('removes a line and recalculates', () => {
    const { component, cartsService } = setup();

    component.removeItem(line(component, 1));

    expect(cartsService.remove).toHaveBeenCalledWith(1);
    expect(component.filteredRows.map(r => r.id)).toEqual([2]);
    expect(component.subtotal).toBe(1500);
  });

  it('keeps the line when removing fails', () => {
    const { component, cartsService } = setup();
    cartsService.remove.mockReturnValue(throwError(() => ({ status: 500 })));

    component.removeItem(line(component, 1));

    expect(component.filteredRows.length).toBe(2);
    expect(line(component, 1).__removing).toBe(false);
  });
});

describe('CartsListComponent - coupons', () => {
  it('asks for a code when the box is empty', () => {
    const { component } = setup();

    component.couponInput = '  ';
    component.applyCoupon();

    expect(component.couponError).toBe('Please enter a coupon code.');
    expect(component.appliedCoupon).toBeNull();
  });

  it('applies a valid coupon: the discount comes off before GST', () => {
    const { component, cartsService } = setup();

    // The API works the discount out and returns it with the check.
    cartsService.checkCouponUsage.mockReturnValueOnce(of({ isValid: true, message: null, discount: 310 } as any));
    component.couponInput = 'SAVE10';
    component.applyCoupon();

    expect(cartsService.checkCouponUsage).toHaveBeenCalledWith(5, 3100, expect.any(Array));
    expect(component.appliedCoupon?.couponCode).toBe('SAVE10');
    expect(component.couponDiscount).toBe(310);
    expect(component.taxableTotal).toBe(2790);
    expect(component.gstTotal).toBeCloseTo(502.2, 2);
    expect(component.total).toBeCloseTo(3100 - 310 + 502.2, 2);
  });

  it('says so when the code does not exist', () => {
    const { component } = setup();

    component.couponInput = 'NOPE';
    component.applyCoupon();

    expect(component.couponError).toBe('Coupon code not found.');
    expect(component.appliedCoupon).toBeNull();
  });

  it('shows the API\'s reason when the coupon cannot be used', () => {
    const { component, cartsService } = setup();
    cartsService.checkCouponUsage.mockReturnValue(of({ isValid: false, message: 'Usage limit reached.' }));

    component.couponInput = 'SAVE10';
    component.applyCoupon();

    expect(component.couponError).toBe('Usage limit reached.');
    expect(component.appliedCoupon).toBeNull();
  });

  it('takes the coupon off again', () => {
    const { component } = setup();
    component.couponInput = 'SAVE10';
    component.applyCoupon();

    component.removeCoupon();

    expect(component.appliedCoupon).toBeNull();
    expect(component.couponDiscount).toBe(0);
    expect(component.total).toBe(3658);
  });
});

describe('CartsListComponent - delivery check', () => {
  it('refuses a pincode that is not 6 digits', () => {
    const { component } = setup();

    component.pinCodeInput = '41';
    component.checkPinCode();

    expect(component.pinCodeError).toBe('Please enter a valid 6-digit pincode.');
  });

  it('blocks checkout when a product is not delivered to the address', () => {
    const blocked = delivery({
      allDeliverable: false,
      items: [{ productId: 101, name: null, deliverable: false, message: 'Not delivered here.' }, { productId: 102, name: null, deliverable: true, message: null }],
    });
    const { component, messages } = setup({ check: blocked });

    expect(component.deliveryBlocked).toBe(true);
    expect(component.undeliverableReason(line(component, 1))).toBe('Not delivered here.');

    component.proceedToCheckout();
    component.nextStep();

    expect(component.currentStep).toBe(1);
    expect(messages.add).toHaveBeenCalledWith(expect.objectContaining({ summary: 'Cannot deliver here' }));
  });
});

describe('CartsListComponent - payment options', () => {
  it('offers Cash on Delivery only when the store allows it', () => {
    expect(setup({ allowCod: true }).component.paymentMethods.map(m => m.id)).toEqual(['COD', 'Razorpay']);
    TestBed.resetTestingModule();
    const { component } = setup({ allowCod: false });
    expect(component.paymentMethods.map(m => m.id)).toEqual(['Razorpay']);
    expect(component.selectedPaymentMethod.id).toBe('Razorpay');
  });
});

describe('CartsListComponent - checkout', () => {
  it('goes Address -> Payment -> Review and back', () => {
    const { component } = setup();

    component.proceedToCheckout();
    expect(component.checkoutView).toBe(true);
    expect(component.currentStep).toBe(1);

    component.nextStep();
    expect(component.currentStep).toBe(2);
    component.nextStep();
    expect(component.currentStep).toBe(3);
    component.prevStep();
    expect(component.currentStep).toBe(2);

    component.backToCart();
    expect(component.checkoutView).toBe(false);
    expect(component.currentStep).toBe(1);
  });

  it('places a Cash on Delivery order to the selected address and empties the cart', () => {
    const { component, buyOrdersService, cartStore, productStore } = setup();
    component.proceedToCheckout();
    component.selectedPaymentMethod = component.paymentMethods.find(m => m.id === 'COD');

    component.placeOrder();

    expect(buyOrdersService.placeOrder).toHaveBeenCalledWith(expect.objectContaining({
      appUserId: 1, paymentMethod: 'COD', shippingPinCode: '411019', shippingCity: 'Pune', subTotalAmount: 3100, orderTotalAmt: 3658,
    }));
    expect(component.orderId).toBe('ORD-500');
    expect(component.currentStep).toBe(4);
    expect(cartStore.clearList).toHaveBeenCalled();
    expect(productStore.clearList).toHaveBeenCalled();
  });

  it('will not place an order without an address', () => {
    const { component, buyOrdersService, messages } = setup();
    component.selectedAddress = null;

    component.placeOrder();

    expect(buyOrdersService.placeOrder).not.toHaveBeenCalled();
    expect(messages.add).toHaveBeenCalledWith(expect.objectContaining({ summary: 'Address required' }));
  });

  it('takes the coupon off when the API says it can no longer be used', () => {
    const { component, buyOrdersService } = setup();
    component.couponInput = 'SAVE10';
    component.applyCoupon();
    buyOrdersService.placeOrder.mockReturnValue(throwError(() => ({
      status: 400, error: { errors: [{ field: 'Coupon', message: 'Coupon used up.' }] },
    })));

    component.placeOrder();

    expect(component.appliedCoupon).toBeNull();
    expect(component.couponError).toBe('Coupon used up.');
  });
});

describe('CartsListComponent - page structure', () => {
  it('shows one cart item per cart line', () => {
    const { el } = setup();
    expect(el.querySelectorAll('.cartLine').length).toBe(2);
  });

  it('shows the empty-cart message when the cart is empty', () => {
    const { el } = setup({ rows: [] });
    expect(el.querySelector('.cartEmpty')).not.toBeNull();
    expect(el.querySelector('.cartPage')).toBeNull();
  });

  it('shows the checkout stepper with every saved address after Proceed to Checkout', () => {
    const { el, render } = setup();

    el.querySelector<HTMLButtonElement>('.cartCheckoutBtn')!.click();
    render();

    expect(el.querySelector('.checkout')).not.toBeNull();
    expect(el.querySelectorAll('.choiceList .choice').length).toBe(2);
  });
});

describe('CartsListComponent - dialogs', () => {
  it('names the dialog headers', () => {
    const { component } = setup();
    expect(component.getDialogHeaderText({}, 'pop_edit')).toBe('Edit Cart');
    expect(component.getDialogHeaderText({}, 'pop_add')).toBe('Add new Cart');
    expect(component.getDialogHeaderText({}, 'pop_view')).toBe('View Cart');
  });
});
