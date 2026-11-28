import { ChangeDetectorRef, Component, HostListener, inject, effect, ElementRef, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { BuyOrder, Cart, BillingAddress, Coupon } from '../../../../core/model';
import { CartsService, CouponUsageCheck, DeliveryCheck } from '../carts.service';
import { CartStore } from '../carts.store';
import { ProductStore } from '../../products/products.store';
import { CartsEditDialogComponent } from '../carts-edit/carts-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { CartsViewDialogComponent } from '../carts-view/carts-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { LoginStore } from '../../../../components/auth-system/login.store';
import { BuyOrdersService } from '../../buyOrders/buyOrders.service';
import { BillingAddressesService } from '../../../user/billingAddresses/billingAddresses.service';
import { CouponsService } from '../../../../core/service';
import { extractApiErrorMessage, isApiFieldError } from '../../../../shared/apiError';
import { BaseService } from '../../../../sharedBase/baseService';
import { CouponOffer, CouponSheetComponent } from '../../../../components/coupon-sheet/coupon-sheet.component';
import { EmptyStateComponent } from '../../../../components/empty-state/empty-state.component';
import { CartItemComponent } from '../../../../components/cart-item/cart-item.component';
import { OrderSummaryComponent } from '../../../../components/order-summary/order-summary.component';
import { VoucherFormComponent } from '../../../../components/voucher-form/voucher-form.component';
import { DeliveryCheckComponent } from '../../../../components/delivery-check/delivery-check.component';
import { CheckoutStepperComponent } from '../../../../components/checkout-stepper/checkout-stepper.component';
import { AddressListComponent } from '../../../../components/address-list/address-list.component';
import { PaymentOptionsComponent } from '../../../../components/payment-options/payment-options.component';
import { VariantStore } from '../../../../variant.store';

declare var Razorpay: any;

/** A cart line's GST: its total rate, what is charged ("CGST 9% + SGST 9%" or "IGST 18%"), the amount and each tax. */
export interface LineGst {
  rate: number;
  label: string;
  amount: number;
  parts: { name: string; rate: number; amount: number }[];
}

// The API's GstRules, with the rates entered on the product - never CGST / SGST and IGST together:
//   delivered in the store's state (INTRA) -> the product's CGST + SGST (half its IGST each when it has none)
//   another state (INTER)                  -> the product's IGST (its CGST + SGST when it has none)
//   abroad (EXPORT)                        -> no GST
// Before an address is chosen (null) it is not known which applies: the line shows "GST" at the IGST rate.
function lineGstOf(item: { igst?: number | null; sgst?: number | null; cgst?: number | null }, taxable: number,
  supplyType: DeliveryCheck['supplyType'] | null): LineGst {
  const igst = Math.max(Number(item.igst) || 0, 0);
  let cgst = Math.max(Number(item.cgst) || 0, 0);
  let sgst = Math.max(Number(item.sgst) || 0, 0);
  const tax = (rate: number) => Math.round(taxable * rate) / 100;
  const none: LineGst = { rate: 0, label: '', amount: 0, parts: [] };
  if (supplyType === 'EXPORT') return none;

  if (supplyType === 'INTRA') {
    if (cgst <= 0 && sgst <= 0) cgst = sgst = igst / 2;
    if (cgst + sgst <= 0) return none;
    const parts = [{ name: 'CGST', rate: cgst, amount: tax(cgst) }, { name: 'SGST', rate: sgst, amount: tax(sgst) }].filter(p => p.rate > 0);
    return { rate: cgst + sgst, label: parts.map(p => `${p.name} ${p.rate}%`).join(' + '), amount: parts.reduce((s, p) => s + p.amount, 0), parts };
  }

  const rate = igst > 0 ? igst : cgst + sgst;
  if (rate <= 0) return none;
  const name = supplyType === 'INTER' ? 'IGST' : 'GST';
  return { rate, label: `${name} ${rate}%`, amount: tax(rate), parts: [{ name, rate, amount: tax(rate) }] };
}

// The coupons the "Check Coupon's" list offers: only those usable right now - not expired (ValidTill passed) and
// already started (ValidFrom reached), the same dates the API checks (CouponDiscount.Problem) when one is applied.
function usableNow(coupons: Coupon[], now = new Date()): Coupon[] {
  return (coupons || []).filter(c =>
    !(c.validTill && now > new Date(c.validTill)) && !(c.validFrom && now < new Date(c.validFrom)));
}

// The summary's GST: ONE row per tax ("CGST", "SGST" or "IGST") with the whole cart's amount of it. The rate is shown
// when every line has the same one ("CGST (9%)"); a cart that mixes rates shows just the tax name.
function summaryGstRows(parts: { name: string; rate: number; amount: number }[]): { label: string; amount: number }[] {
  const order = ['CGST', 'SGST', 'IGST', 'GST'];
  const byName = new Map<string, { rates: Set<number>; amount: number }>();
  for (const p of parts) {
    const row = byName.get(p.name) ?? { rates: new Set<number>(), amount: 0 };
    row.rates.add(p.rate);
    row.amount += p.amount;
    byName.set(p.name, row);
  }
  return [...byName.entries()]
    .sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))
    .map(([name, r]) => ({ label: r.rates.size === 1 ? `${name} (${[...r.rates][0]}%)` : name, amount: r.amount }));
}

@Component({
  selector: 'app-carts-list',
  standalone: true,
  imports: [
    SharedModule,
    CouponSheetComponent,
    EmptyStateComponent,
    CartItemComponent,
    OrderSummaryComponent,
    VoucherFormComponent,
    DeliveryCheckComponent,
    CheckoutStepperComponent,
    AddressListComponent,
    PaymentOptionsComponent,
  ],
  templateUrl: './carts-list.component.html',
  providers: [DialogService, ConfirmationService]
})

export class CartsListComponent extends ListComponent<Cart> {
  typeName = 'cart';
  readonly store = inject(CartStore);
  readonly loginStore = inject(LoginStore);
  readonly variantStore = inject(VariantStore);
  private readonly productStore = inject(ProductStore);
  private readonly couponsService = inject(CouponsService);
  private readonly inBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  // HTTP replies do not always trigger change detection here (the view kept showing "Checking..." after the
  // coupon reply until the next click), so the coupon callbacks mark the view for check themselves.
  private readonly cdr = inject(ChangeDetectorRef);

  checkoutView: boolean = false;
  isPlacingOrder: boolean = false;
  isProcessingPayment: boolean = false;
  orderId: string = '';

  constructor(
    public router: Router,
    public override elementRef: ElementRef,
    public cartsService: CartsService,
    public buyOrderService: BuyOrdersService,
    private billingAddressesService: BillingAddressesService) {
    super(cartsService, elementRef);
    if (this.loginStore.loginInfo.isUserLoggedIn()) {
      const search = { "AppUserId": this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id }
      this.store.clearList();
      this.store.setListSearch(search);
      this.store.loadList({});
      this.loadBillingAddresses();
      this.loadCouponList();
      this.loadPaymentOptions();
    }

    this.setStore(this.store);
    effect(() => {
      this.recalcTotals();
    });

    this.searchKey = this.router.url + '_carts_list';

    this.cols = [
      { field: 'id', header: 'Id' },
      { field: 'name', header: 'Item Name ' },
      { field: 'productId', header: 'ProductId' },
      { field: 'qty', header: 'Quantity' },
      { field: 'regularPrice', header: 'Regular Price' },
      { field: 'salePrice', header: 'Sale Price' },
      { field: 'couponDiscount', header: 'Coupon Discount' },
      { field: 'igst', header: 'Igst' },
      { field: 'sgst', header: 'Sgst' },
      { field: 'cgst', header: 'Cgst' },
      { field: 'totalGst', header: 'Total Gst' },
      { field: 'totalAmount', header: 'Total Amount' },
      { field: 'appUserId', header: 'App User Id' },
      { field: 'image', header: 'Image' },
      { field: 'slug', header: 'Slug' },
      { field: 'minQty', header: 'Minimum Qty' },
      { field: 'createDate', header: 'Create Date' },
      { field: 'updateDate', header: 'Update Date' },
      { field: 'deleteDate', header: 'Delete Date' },
      { field: 'createById', header: 'Create By Id' },
      { field: 'updateById', header: 'Update By Id' },
      { field: 'deleteById', header: 'Delete By Id' },
      { field: 'isDelete', header: 'Is Delete' },
    ];

    this.currentRoute = 'carts';
    this.variantStore.load();
  }

  getComponentForDialog(type: string) {
    // return type === 'pop_view' ? CartsViewDialogComponent : CartsEditDialogComponent;
    return CartsViewDialogComponent;
  }
  goto(url: any) {
    this.helperService.routeNavigate(url);
  }
  getDialogHeaderText(item: Cart, type: string) {
    let headerText = '';
    switch (type) {
      case 'pop_edit':
        headerText = 'Edit Cart';
        break;
      case 'pop_add':
        headerText = 'Add new Cart';
        break;
      case 'pop_view':
        headerText = 'View Cart';
        break;
    }
    return headerText;
  }


  subtotal = 0;
  shipping = 0;
  /** Each product's shipping per unit (by product id), from the product itself - see loadShippingRates. */
  private shippingRates: Record<string, number> = {};
  couponDiscount = 0;
  /** The applied coupon's discount as the API worked it out for the current cart. */
  private serverCouponDiscount = 0;
  /** The part of the cart the coupon covers, and which items (the API's answer for the current cart). */
  private serverEligibleSubtotal: number | null = null;
  private serverCovered: boolean[] | null = null;
  /** The cart and coupon the last coupon check was for (so an unchanged cart is not checked again). */
  private couponCheckKey = '';
  /** GST of the whole cart (the sum of lineGst). */
  gstTotal = 0;
  total = 0;
  /** GST of each cart line (by cart row id): what is charged and the amount - see computeTotals. */
  lineGst: Record<number, LineGst> = {};
  /** The part of the applied coupon's discount on each cart line (by cart row id); 0 when the coupon does not cover it. */
  lineCouponShare: Record<number, number> = {};
  /** The cart's GST for the summary: one row per tax - CGST + SGST, or IGST - see summaryGstRows. */
  gstRows: { label: string; amount: number }[] = [];
  /** What GST is charged on: the subtotal less the coupon discount (shipping carries no GST). */
  taxableTotal = 0;

  couponInput = '';
  appliedCoupon: Coupon | null = null;
  couponError = '';
  couponLoading = false;
  couponList: Coupon[] = [];
  showCouponDialog = false;

  addresses: BillingAddress[] = [];
  newAddress: BillingAddress = {};

  // Choosing (or editing) the delivery address re-checks delivery and GST for it.
  private _selectedAddress: BillingAddress | null = null;
  get selectedAddress(): BillingAddress | null {
    return this._selectedAddress;
  }
  set selectedAddress(address: BillingAddress | null) {
    this._selectedAddress = address;
    this.checkDelivery();
  }

  /**
   * Location/CheckDelivery: served or not (per product), and CGST + SGST vs IGST - for the pincode typed in the cart's
   * "Check delivery" box, or for the selected address (which it starts with, and which checkout always uses).
   */
  delivery: DeliveryCheck | null = null;
  deliveryLoading = false;
  private deliveryKey = '';

  /** The cart page's pincode box. */
  pinCodeInput = '';
  pinCodeError = '';

  /** "Check" in the cart's pincode box: delivery and GST for that pincode. */
  checkPinCode(): void {
    const pinCode = (this.pinCodeInput || '').replace(/\D/g, '');
    this.pinCodeInput = pinCode;
    if (pinCode.length !== 6) {
      this.pinCodeError = this.translate.instant('cart.delivery.invalidPincode');
      return;
    }
    this.pinCodeError = '';
    // The selected address's state is used only when the pincode is that address's own.
    const state = this._selectedAddress?.pinCode?.trim() === pinCode ? this._selectedAddress?.state : null;
    this.runDeliveryCheck(pinCode, state, true);
  }

  /** Delivery and GST for the selected address, plus a real carrier shipping quote (on choosing / editing the
   *  address, and on going to checkout) - one call (Shipment/EstimateCartDeliveryCost), not two. */
  checkDelivery(force = false): void {
    const address = this._selectedAddress;
    const pinCode = (address?.pinCode ?? '').trim();
    if (pinCode) {
      this.pinCodeInput = pinCode;
      this.pinCodeError = '';
    }
    this.runCartDeliveryCheck(pinCode, address?.state, force);
  }

  /** A real carrier quote for the cart, replacing the static per-product shipping total in computeTotals() once
   *  the selected address's pincode has one. null (no quote, or no partner configured for this vendor) falls
   *  back to that static total - see computeTotals. */
  realShippingAmount: number | null = null;

  /** Whether a delivery address has actually been checked yet (selected, added, or typed into the pincode box) -
   *  shipping is not shown or charged until then, since it depends on where the order is going. */
  get shippingKnown(): boolean {
    return this.delivery != null;
  }

  private runCartDeliveryCheck(pinCode: string, state: string | null | undefined, force: boolean): void {
    const key = pinCode ? `${pinCode}|${state ?? ''}` : '';
    if (!force && key === this.deliveryKey) return;
    this.deliveryKey = key;

    if (!key || !this.inBrowser) {
      this.delivery = null;
      this.realShippingAmount = null;
      this.computeTotals();
      this.cdr.markForCheck();
      return;
    }

    this.deliveryLoading = true;
    this.cdr.markForCheck();
    this.cartsService.checkCartDelivery(pinCode, state).subscribe({
      next: (check) => {
        if (key !== this.deliveryKey) return; // another pincode / address was checked meanwhile
        this.delivery = check;
        this.realShippingAmount = check?.shippingAvailable && check.shippingAmount != null ? check.shippingAmount : null;
        this.deliveryLoading = false;
        this.computeTotals();
        this.cdr.markForCheck();
      },
      error: () => {
        if (key !== this.deliveryKey) return;
        // Checkout checks again; until then the GST split is simply not shown.
        this.delivery = null;
        this.realShippingAmount = null;
        this.deliveryLoading = false;
        this.pinCodeError = this.translate.instant('cart.delivery.checkFailed');
        this.computeTotals();
        this.cdr.markForCheck();
      }
    });
  }

  private runDeliveryCheck(pinCode: string, state: string | null | undefined, force: boolean): void {
    const key = pinCode ? `${pinCode}|${state ?? ''}` : '';
    if (!force && key === this.deliveryKey) return;
    this.deliveryKey = key;

    if (!key || !this.inBrowser) {
      this.delivery = null;
      this.computeTotals();
      this.cdr.markForCheck();
      return;
    }

    this.deliveryLoading = true;
    this.cdr.markForCheck();
    this.cartsService.checkDelivery(pinCode, state).subscribe({
      next: (check) => {
        if (key !== this.deliveryKey) return; // another pincode / address was checked meanwhile
        this.delivery = check;
        this.deliveryLoading = false;
        this.computeTotals();
        this.cdr.markForCheck();
      },
      error: () => {
        if (key !== this.deliveryKey) return;
        // Checkout checks again; until then the GST split is simply not shown.
        this.delivery = null;
        this.deliveryLoading = false;
        this.pinCodeError = this.translate.instant('cart.delivery.checkFailed');
        this.computeTotals();
        this.cdr.markForCheck();
      }
    });
  }

  /** What the cart's pincode box says about the checked pincode: GST that applies there. */
  get supplyTypeNote(): string {
    switch (this.delivery?.supplyType) {
      case 'INTRA': return this.translate.instant('cart.delivery.intraNote');
      case 'INTER': return this.translate.instant('cart.delivery.interNote');
      case 'EXPORT': return this.translate.instant('cart.delivery.exportNote');
      default: return this.translate.instant('cart.delivery.defaultNote');
    }
  }

  /** Why a cart line cannot be delivered to the checked pincode (null when it can, or while unknown). */
  undeliverableReason(item: Cart): string | null {
    const found = this.delivery?.items?.find(i => String(i.productId) === String(item.productId));
    return found && !found.deliverable ? (found.message || this.translate.instant('cart.delivery.notDeliverable')) : null;
  }

  /** The order cannot be placed to this address: the pincode is not served, or a product in the cart is not. */
  get deliveryBlocked(): boolean {
    if (!this.delivery) return false;
    if (!this.delivery.deliverable) return true;
    return (this.filteredRows || []).some(item => this.undeliverableReason(item) != null);
  }

  loadBillingAddresses(): void {
    const userId = this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id;
    this.billingAddressesService.getAll({ AppUserId: userId }).subscribe((res: any) => {
      this.addresses = res?.data ?? [];
      this.selectedAddress = this.addresses.find((a: any) => a.isDefaultAddress) ?? this.addresses[0] ?? null;
    });
  }

  loadCouponList(): void {
    this.couponsService.getAll({ IsActive: true }).subscribe({
      next: (res: any) => {
        this.couponList = usableNow(res?.data ?? []);
        if (this.showCouponDialog) this.refreshCouponPreview();
        this.cdr.markForCheck();
      },
      error: () => {
        this.couponList = [];
        this.cdr.markForCheck();
      }
    });
  }

  openCouponList(): void {
    this.showCouponDialog = true;
    this.refreshCouponPreview();
  }

  /** Per coupon id: what the API says it takes off this cart (or why it cannot be used), for the dialog's cards. */
  couponPreview: Record<string, { isValid: boolean; discount: number; message: string | null }> = {};
  private couponPreviewRun = 0;

  /**
   * Asks the API, for each coupon in the dialog, what it would take off this cart - worked out on the items it covers,
   * so a coupon for certain brands, categories, collections or products shows its real saving too.
   */
  private refreshCouponPreview(): void {
    const run = ++this.couponPreviewRun;
    const items = this.cartItemsForCoupon();
    const subtotal = this.subtotal;
    this.couponPreview = {};
    for (const coupon of this.couponList) {
      this.cartsService.checkCouponUsage(Number(coupon.id), subtotal, items).subscribe({
        next: (check) => {
          if (run !== this.couponPreviewRun) return;
          this.couponPreview = {
            ...this.couponPreview,
            [String(coupon.id)]: { isValid: check?.isValid !== false, discount: Number(check?.discount) || 0, message: check?.isValid === false ? this.couponCheckMessage(check, coupon) : null },
          };
          this.cdr.markForCheck();
        },
        error: () => {
          // No answer for this coupon: its card falls back to the local figure.
        },
      });
    }
  }

  @HostListener('document:keydown.escape')
  closeCouponList(): void {
    if (!this.showCouponDialog) return;
    this.showCouponDialog = false;
    this.cdr.markForCheck();
  }

  /**
   * What one coupon card in the "Apply Coupon" dialog shows: its offer ("25% OFF" / "₹100 OFF"), its conditions,
   * what it saves on this cart, and - when the cart is below its minimum bill - how much more to add.
   */
  /** couponOffer bound to this page, for the coupon sheet to call per coupon. */
  readonly couponOfferFn = (coupon: Coupon): CouponOffer => this.couponOffer(coupon);

  couponOffer(coupon: Coupon): CouponOffer {
    const type = (coupon.discountType || '').trim().toLowerCase();
    const isPercent = type.startsWith('percent') || type.startsWith('%');
    const value = Number(coupon.discount) || 0;
    const minBill = Number(coupon.minBill) || 0;
    const maxDiscount = Number(coupon.maxDiscount) || 0;

    const terms: string[] = [];
    if (minBill > 0) terms.push(this.translate.instant('cart.couponSheet.minOrder', { amount: minBill }));
    if (isPercent && maxDiscount > 0) terms.push(this.translate.instant('cart.couponSheet.maxDiscount', { amount: maxDiscount }));

    const shortBy = Math.max(minBill - this.subtotal, 0);
    return {
      headline: isPercent
        ? this.translate.instant('cart.couponSheet.percentOff', { value })
        : this.translate.instant('cart.couponSheet.amountOff', { value }),
      terms,
      // The API's figure for this coupon on the cart, once it has answered; until then (or if it did not answer) the local
      // figure, which is only right for a coupon that covers the whole cart.
      saves: this.couponPreview[String(coupon.id)]
        ? (this.couponPreview[String(coupon.id)].isValid ? this.couponPreview[String(coupon.id)].discount : 0)
        : (shortBy > 0 || this.isScopedCoupon(coupon) ? 0 : this.computeCouponDiscount(coupon, this.subtotal)),
      shortBy: Math.round(shortBy * 100) / 100,
      applied: !!this.appliedCoupon && this.appliedCoupon.id === coupon.id
    };
  }

  useCoupon(coupon: Coupon): void {
    this.couponInput = coupon.couponCode || '';
    this.showCouponDialog = false;
    this.applyCoupon();
  }

  // Only two real payment flows exist end-to-end: pay on delivery, or pay
  // online through Razorpay's own widget (which offers UPI/card/netbanking
  // itself - there's no separate backend flow for those, so no separate
  // top-level options for them either).
  private readonly allPaymentMethods = [
    {
      id: 'COD',
      label: 'cart.payment.cod',
      sub: 'cart.payment.codSub',
      icon: 'ri-hand-coin-line',
    },
    {
      id: 'Razorpay',
      label: 'cart.payment.online',
      sub: 'cart.payment.onlineSub',
      icon: 'ri-bank-card-line',
    }
  ];

  // Fixed English names for the order record (BuyOrder.paymentMethodLabel) - independent of the
  // storefront's current language, since invoices / admin screens show it back as stored.
  private readonly allPaymentMethodLabelsEn: Record<string, string> = {
    COD: 'Cash on Delivery',
    Razorpay: 'Pay Online',
  };

  // Pay Online always; Cash on Delivery only while the store allows it (Configuration ALLOWCODPAYMENT - see
  // loadPaymentOptions).
  paymentMethods = this.allPaymentMethods.filter(m => m.id !== 'COD');

  selectedPaymentMethod: any = this.paymentMethods[0];

  loadPaymentOptions(): void {
    this.cartsService.getPaymentOptions().subscribe({
      next: (options) => {
        this.paymentMethods = options?.allowCodPayment === true
          ? [...this.allPaymentMethods]
          : this.allPaymentMethods.filter(m => m.id !== 'COD');
        if (!this.paymentMethods.some(m => m.id === this.selectedPaymentMethod?.id)) {
          this.selectedPaymentMethod = this.paymentMethods[0];
        }
        this.cdr.markForCheck();
      },
      // Setting not available: Pay Online only (checkout refuses Cash on Delivery then too).
      error: () => { }
    });
  }

  /**
   * + / - on a cart line, in steps of the product's minimum quantity (never below it). The line and the totals change at
   * once; the API (Cart/CartQuantityUpdate, which also refuses more than is in stock) then saves it. If the API
   * refuses, the line goes back and the reason is shown.
   */
  changeQty(item: any, type: 'add' | 'remove') {
    if (item.__updating || item.__removing) return;

    const step = item.minQty || 1;
    const delta = type === 'add' ? step : -step;
    if (delta < 0 && (item.qty || 0) + delta < step) return;

    const previousQty = item.qty;
    const previousTotal = item.totalAmount;
    item.qty = (item.qty || 0) + delta;
    item.totalAmount = item.qty * (item.salePrice || 0);
    item.__updating = true;
    this.computeTotals();
    this.cdr.markForCheck();

    const appUserId = item.appUserId ?? this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id;
    // CartQuantityUpdate adds qty to the line (a negative qty takes units off).
    this.cartsService.cartQuantityUpdate({ productId: item.productId, appUserId, qty: delta, salePrice: item.salePrice }, 'update').subscribe({
      // Saved: the line already shows the new quantity. (No store reload - it would flash the page loader, and an
      // error there would empty the cart.)
      next: () => {
        item.__updating = false;
        // dataChange first (the navbar's own cart-count refresh, an unrelated side effect of it) - then the
        // real shipping re-check last, once the new quantity is actually saved. EstimateCartDeliveryCost reads
        // the cart straight from the database, so firing it any earlier would price the previous quantity.
        BaseService.helperService.dataChange.next('cart-change');
        if (this.shippingKnown) this.checkDelivery(true);
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        item.__updating = false;
        item.qty = previousQty;
        item.totalAmount = previousTotal;
        this.computeTotals();
        this.messageService.add({
          severity: 'error', summary: this.translate.instant('cart.errors.couldNotUpdateQty'),
          detail: extractApiErrorMessage(err, this.translate.instant('cart.errors.tryAgain')),
        });
        this.cdr.markForCheck();
      }
    });
  }

  /** Removes a cart line. If the API refuses, the line stays and the reason is shown. */
  removeItem(item: any) {
    if (item.__removing || item.__updating) return;
    item.__removing = true;
    this.cdr.markForCheck();

    this.cartsService.remove(item.id).subscribe({
      next: () => {
        this.filteredRows = this.filteredRows.filter((r: any) => r.id !== item.id);
        this.computeTotals();
        // dataChange first, then the real shipping re-check last - same ordering as changeQty, and for the
        // same reason (the cart's total weight just changed, so a quote shown for it is now stale).
        BaseService.helperService.dataChange.next('cart-change');
        if (this.shippingKnown) this.checkDelivery(true);
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        item.__removing = false;
        this.messageService.add({
          severity: 'error', summary: this.translate.instant('cart.errors.couldNotRemoveItem'),
          detail: extractApiErrorMessage(err, this.translate.instant('cart.errors.tryAgain')),
        });
        this.cdr.markForCheck();
      }
    });
  }

  // The store's rows are frozen (NgRx freezes state), so setting item.qty / item.__updating on them fails: the page
  // works on its own copies, rebuilt whenever the store (re)loads the cart.
  recalcTotals() {
    this.filteredRows = (this.store.list.entities() || []).map((row: any) => ({ ...row }));
    this.computeTotals();
    this.cdr.markForCheck();
    this.loadShippingRates();
  }

  /**
   * Shipping per unit of the cart's products not fetched yet (Cart/ShippingRates). It is set on each product, and
   * the order is charged it times the quantity (BuyOrder/AddOrder), so a qty change needs no new fetch.
   */
  private loadShippingRates() {
    const ids = [...new Set((this.filteredRows || []).map(i => String(i.productId ?? '')))]
      .filter(id => id && !(id in this.shippingRates));
    if (!ids.length || !this.inBrowser) return;
    this.cartsService.shippingRates(ids).subscribe({
      next: (rates) => {
        for (const id of ids) this.shippingRates[id] = 0;
        for (const r of rates) this.shippingRates[String(r.productId)] = Number(r.shippingAmount) || 0;
        this.computeTotals();
        this.cdr.markForCheck();
      },
      // Left unfetched, so the next cart load asks again; checkout charges the products' shipping either way.
      error: () => {}
    });
  }

  // The base list component sets filteredRows to the store's (frozen) rows after every load: use copies instead.
  override onDataLoadComplete(): void {
    this.recalcTotals();
  }

  // Same maths as the API's CouponDiscount.Compute (what the order is charged): a type starting with
  // "percent" ("PERCENT", "Percentage") takes Discount % of the bill, anything else Discount off; MaxDiscount
  // (when above 0) caps it, and it never goes above the bill.
  /** Whether the coupon is for certain brands, categories, collections or products (not the whole cart). */
  private isScopedCoupon(coupon: Coupon): boolean {
    const c = coupon as Coupon & Record<string, unknown>;
    return ['productIds', 'brandIds', 'categoryIds', 'collectionIds'].some(f => String(c[f] ?? '').trim() !== '');
  }

  private computeCouponDiscount(coupon: Coupon, subtotal: number): number {
    const type = (coupon.discountType || '').trim().toLowerCase();
    const isPercent = type.startsWith('percent') || type.startsWith('%');
    const value = Number(coupon.discount) || 0;
    if (subtotal <= 0 || value <= 0) return 0;
    let discount = isPercent ? subtotal * value / 100 : value;
    const max = Number(coupon.maxDiscount) || 0;
    if (max > 0) discount = Math.min(discount, max);
    return Math.round(Math.min(discount, subtotal) * 100) / 100;
  }

  /** The coupon's discount on one cart line, for the cart's line (0 when the coupon does not cover it). */
  couponShareOf(item: { id?: number | null }): number {
    return item.id != null ? this.lineCouponShare[item.id] ?? 0 : 0;
  }

  computeTotals() {
    this.subtotal = (this.filteredRows || []).reduce((s, i) => s + ((i.salePrice || 0) * (i.qty || 1)), 0);
    // Same as the API's ShippingCharges: each product's shipping per unit, times the quantity - used only when
    // no real carrier quote is available yet for the selected address (see runCartDeliveryCheck). Shipping
    // depends on where it's going, so until a delivery address has actually been checked (shippingKnown),
    // neither this static fallback nor a real quote is shown or charged - see order-summary's "pending" label.
    const staticShipping = Math.round((this.filteredRows || []).reduce((s, i) =>
      s + (this.shippingRates[String(i.productId ?? '')] || 0) * Math.max(1, i.qty || 1), 0) * 100) / 100;
    this.shipping = this.shippingKnown ? (this.realShippingAmount ?? staticShipping) : 0;

    // The discount is the API's: it depends on which cart items the coupon covers (its brands, categories,
    // collections or products). A cart change re-checks it; the check also drops a coupon no longer valid.
    this.syncCouponDiscount();
    this.couponDiscount = this.appliedCoupon ? this.serverCouponDiscount : 0;

    // GST, the way checkout charges it (BuyOrderController.AddOrder): per line, on the line total less the
    // line's share of the coupon, split by where the selected address is (see lineGstOf). Shipping carries no GST.
    this.lineGst = {};
    this.lineCouponShare = {};
    this.gstTotal = 0;
    const byTax = new Map<string, { name: string; rate: number; amount: number }>();
    for (const [index, item] of (this.filteredRows || []).entries()) {
      const lineTotal = (item.salePrice || 0) * (item.qty || 1);
      // The coupon's discount is shared over the items it covers (as checkout does); other items get none.
      const coveredBase = this.serverEligibleSubtotal ?? this.subtotal;
      const isCovered = this.serverCovered ? this.serverCovered[index] !== false : true;
      const couponShare = this.appliedCoupon && coveredBase > 0 && isCovered ? this.couponDiscount * lineTotal / coveredBase : 0;
      const gst = lineGstOf(item, lineTotal - couponShare, this.delivery?.supplyType ?? null);
      if (item.id != null) {
        this.lineGst[item.id] = gst;
        this.lineCouponShare[item.id] = Math.round(couponShare * 100) / 100;
      }
      for (const part of gst.parts) {
        const key = `${part.name}|${part.rate}`;
        const row = byTax.get(key) ?? { name: part.name, rate: part.rate, amount: 0 };
        row.amount += part.amount;
        byTax.set(key, row);
      }
      this.gstTotal += gst.amount;
    }
    this.gstRows = summaryGstRows([...byTax.values()]);
    this.taxableTotal = Math.max(this.subtotal - this.couponDiscount, 0);

    this.total = Math.max(this.subtotal + this.shipping - this.couponDiscount + this.gstTotal, 0);
  }

  applyCoupon() {
    if (this.couponLoading) return;
    const code = (this.couponInput || '').trim();
    this.couponError = '';
    if (!code) {
      this.couponError = this.translate.instant('cart.coupon.enterCode');
      return;
    }

    this.couponLoading = true;
    this.couponsService.getAll({ CouponCode: code, IsActive: true }).subscribe({
      next: (res: any) => {
        this.couponLoading = false;
        const list: Coupon[] = res?.data ?? res ?? [];
        const coupon = Array.isArray(list) ? list[0] : null;

        if (!coupon) {
          this.appliedCoupon = null;
          this.couponError = this.translate.instant('cart.coupon.notFound');
          this.computeTotals();
          this.cdr.markForCheck();
          return;
        }

        const now = new Date();
        if (coupon.validFrom && now < new Date(coupon.validFrom)) {
          this.couponError = this.translate.instant('cart.coupon.notActiveYet');
        } else if (coupon.validTill && now > new Date(coupon.validTill)) {
          this.couponError = this.translate.instant('cart.coupon.expired');
        } else {
          // Its usage limit is known only to the API (it counts orders across all customers).
          this.checkUsageThenApply(coupon);
          return;
        }
        this.computeTotals();
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        this.couponLoading = false;
        this.couponError = extractApiErrorMessage(err, this.translate.instant('cart.coupon.validateFailed'));
        this.cdr.markForCheck();
      }
    });
  }

  /** Why the API says a coupon cannot be used, translated from its stable messageKey (falls back to its English message). */
  private couponCheckMessage(check: CouponUsageCheck | null | undefined, coupon?: Coupon | null): string {
    switch (check?.messageKey) {
      case 'NOT_STARTED': return this.translate.instant('cart.coupon.notActiveYet');
      case 'EXPIRED': return this.translate.instant('cart.coupon.expired');
      case 'MIN_BILL': return this.translate.instant('cart.coupon.addMoreToUse', { minBill: coupon?.minBill ?? 0 });
      case 'NOT_APPLICABLE': return this.translate.instant('cart.coupon.notApplicable');
      case 'NOT_AVAILABLE':
      case 'USAGE_LIMIT':
        return this.translate.instant('cart.coupon.cannotBeUsed');
      default:
        return check?.message || this.translate.instant('cart.coupon.cannotBeUsed');
    }
  }

  /** The cart's lines as the API's coupon check reads them (product and amount). */
  private cartItemsForCoupon(): { productId: string; amount: number }[] {
    return (this.filteredRows || []).map(i => ({
      productId: String(i.productId ?? ''),
      amount: (i.salePrice || 0) * (i.qty || 1),
    }));
  }

  /**
   * Re-checks the applied coupon when the cart changed: the API works out its discount on the items it covers, and says
   * whether it still applies. Each distinct cart (and coupon) is checked once; computeTotals runs again when the answer comes.
   */
  private syncCouponDiscount() {
    if (!this.appliedCoupon) {
      this.serverCouponDiscount = 0;
      this.serverEligibleSubtotal = null;
      this.serverCovered = null;
      this.couponCheckKey = '';
      return;
    }
    const items = this.cartItemsForCoupon();
    const key = `${this.appliedCoupon.id}|${JSON.stringify(items)}`;
    if (key === this.couponCheckKey || this.couponLoading) return;
    this.couponCheckKey = key;
    const coupon = this.appliedCoupon;
    this.cartsService.checkCouponUsage(Number(coupon.id), this.subtotal, items).subscribe({
      next: (check) => {
        // The cart changed while this was checked: the newer check decides.
        if (this.couponCheckKey !== key) return;
        if (check && check.isValid === false) {
          this.appliedCoupon = null;
          this.serverCouponDiscount = 0;
          this.serverEligibleSubtotal = null;
          this.serverCovered = null;
          this.couponError = this.couponCheckMessage(check, coupon);
        } else {
          this.serverCouponDiscount = Number(check?.discount) || 0;
          this.serverEligibleSubtotal = check?.eligibleSubTotal ?? null;
          this.serverCovered = check?.covered ?? null;
        }
        this.computeTotals();
        this.cdr.markForCheck();
      },
      error: () => {
        // Keep the last discount the API gave; the order check at checkout still decides.
      },
    });
  }

  private checkUsageThenApply(coupon: Coupon) {
    this.couponLoading = true;
    const items = this.cartItemsForCoupon();
    this.cartsService.checkCouponUsage(Number(coupon.id), this.subtotal, items).subscribe({
      next: (check) => {
        this.couponLoading = false;
        if (check && check.isValid === false) {
          this.appliedCoupon = null;
          this.serverCouponDiscount = 0;
          this.couponError = this.couponCheckMessage(check, coupon);
        } else {
          this.appliedCoupon = coupon;
          this.serverCouponDiscount = Number(check?.discount) || 0;
          this.serverEligibleSubtotal = check?.eligibleSubTotal ?? null;
          this.serverCovered = check?.covered ?? null;
          this.couponCheckKey = `${coupon.id}|${JSON.stringify(items)}`;
          this.couponError = '';
        }
        this.computeTotals();
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        this.couponLoading = false;
        this.appliedCoupon = null;
        this.couponError = extractApiErrorMessage(err, this.translate.instant('cart.coupon.validateFailed'));
        this.computeTotals();
        this.cdr.markForCheck();
      }
    });
  }

  removeCoupon() {
    this.appliedCoupon = null;
    this.couponInput = '';
    this.couponError = '';
    this.computeTotals();
  }

  isSavingAddress = false;
  addNewAddress = false;
  /** The address being edited (its form reuses the "Add New Address" fields/form); null while adding a new one. */
  editingAddress: BillingAddress | null = null;

  /** Whether the "Add New Address" form has everything required filled in. */
  newAddressValid(): boolean {
    const a = this.newAddress;
    return !!(a.firstName?.trim() && a.lastName?.trim() && a.mobile?.trim()
      && a.address?.trim() && a.city?.trim() && a.state?.trim() && a.pinCode?.trim());
  }

  toggleAddNewAddress(): void {
    this.addNewAddress = !this.addNewAddress;
    this.editingAddress = null;
    this.newAddress = {};
  }

  /** Opens the same form pre-filled, to edit this saved address instead of adding a new one. */
  editAddress(address: BillingAddress): void {
    this.editingAddress = address;
    const [firstName, ...rest] = (address.name ?? '').trim().split(/\s+/);
    this.newAddress = { ...address, firstName, lastName: rest.join(' ') };
    this.addNewAddress = true;
  }

  /** Saves the "Add New Address" form - adds it (then selects it and moves on), or saves changes to the address
   *  being edited (editAddress) in place without changing the current selection/step. */
  saveNewAddress(): void {
    if (this.isSavingAddress || !this.newAddressValid()) return;

    const payload: BillingAddress = {
      ...this.editingAddress,
      ...this.newAddress,
      name: `${this.newAddress.firstName ?? ''} ${this.newAddress.lastName ?? ''}`.trim(),
      appUserId: this.loginStore.loginInfo.userInfo()?.userInfo?.[0]?.id,
      isDefaultAddress: this.editingAddress?.isDefaultAddress ?? false,
    };

    const wasEditing = this.editingAddress;
    this.isSavingAddress = true;
    const save$ = wasEditing ? this.billingAddressesService.update(payload) : this.billingAddressesService.add(payload);
    save$.subscribe({
      next: (res: any) => {
        this.isSavingAddress = false;
        const body = res?.data ?? res;
        const saved: BillingAddress = body?.id ? body : payload;
        if (wasEditing) {
          this.addresses = this.addresses.map(a => a.id === saved.id ? saved : a);
          if (this.selectedAddress?.id === saved.id) this.selectedAddress = saved;
        } else {
          this.addresses = [...this.addresses, saved];
          this.selectedAddress = saved;
        }
        this.addNewAddress = false;
        this.editingAddress = null;
        this.newAddress = {};
        if (!wasEditing) this.advanceStep();
      },
      error: (err: any) => {
        this.isSavingAddress = false;
        this.messageService.add({
          severity: 'error', summary: this.translate.instant('cart.errors.couldNotSaveAddress'),
          detail: extractApiErrorMessage(err, this.translate.instant('cart.errors.couldNotAddAddress')),
        });
      },
    });
  }

  proceedToCheckout() {
    // Checkout delivers to the selected address: its delivery and GST replace a pincode checked on the cart page.
    this.checkDelivery();
    this.checkoutView = true;
    this.currentStep = 1;
    this.helperService.scrollToTop();
  }

  backToCart() {
    this.checkoutView = false;
    this.currentStep = 1;
    this.addNewAddress = false;
    this.placedOrder = null;
    this.paymentError = '';
    this.helperService.scrollToTop();
  }

  currentStep: number = 1;

  nextStep() {
    if (this.currentStep === 1) {
      if (this.addNewAddress) {
        if (!this.newAddressValid()) {
          this.messageService.add({
            severity: 'warn', summary: this.translate.instant('cart.checkout.addressRequired'),
            detail: this.translate.instant('cart.checkout.fillAllAddressFields'),
          });
          return;
        }
        this.saveNewAddress();
        return;
      }
      if (!this.selectedAddress) {
        this.messageService.add({
          severity: 'warn', summary: this.translate.instant('cart.checkout.addressRequired'),
          detail: this.translate.instant('cart.checkout.selectOrAddAddress'),
        });
        return;
      }
      if (this.deliveryBlocked) {
        this.messageService.add({
          severity: 'warn', summary: this.translate.instant('cart.delivery.cannotDeliverHere'),
          detail: this.delivery?.message || this.translate.instant('cart.delivery.genericBlocked'), life: 8000
        });
        return;
      }
    }
    this.advanceStep();
  }

  private advanceStep() {
    if (this.currentStep < 4) {
      this.currentStep++;
      this.helperService.scrollToTop();
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.helperService.scrollToTop();
    }
  }

  // The order already placed for this checkout session (created once, even
  // across a failed/retried Razorpay payment attempt) and any payment error
  // to show alongside a retry option.
  placedOrder: BuyOrder | null = null;
  paymentError = '';
  private razorpayScriptPromise: Promise<void> | null = null;

  placeOrder() {
    if (this.isPlacingOrder || this.isProcessingPayment) return;
    if (!this.selectedAddress) {
      this.messageService.add({
        severity: 'warn', summary: this.translate.instant('cart.checkout.addressRequired'),
        detail: this.translate.instant('cart.checkout.selectAddress'),
      });
      this.currentStep = 1;
      return;
    }
    if (this.deliveryBlocked) {
      this.messageService.add({
        severity: 'warn', summary: this.translate.instant('cart.delivery.cannotDeliverHere'),
        detail: this.delivery?.message || this.translate.instant('cart.delivery.genericBlocked'), life: 8000
      });
      return;
    }

    const userInfo = this.loginStore.loginInfo.userInfo()?.userInfo?.[0];
    const isRazorpay = this.selectedPaymentMethod?.id === 'Razorpay';

    const orderModel: BuyOrder = {
      appUserId: userInfo?.id,

      name: this.selectedAddress?.name ?? '',

      billingName: this.selectedAddress?.name ?? '',
      // The address's own email only - never the login email, or it gets saved onto the
      // address. The backend falls back to the account email for the order record itself.
      billingEmailId: this.selectedAddress?.emailId ?? '',
      billingMobile: this.selectedAddress?.mobile ?? userInfo?.mobile,
      billingCountry: 'India',
      billingCountryLabel: 'India',
      billingAddressLine1: this.selectedAddress?.address ?? '',
      billingAddressLine2: this.selectedAddress?.addressLine2 ?? '',
      billingCity: this.selectedAddress?.city ?? '',
      billingState: this.selectedAddress?.state ?? '',
      billingPinCode: this.selectedAddress?.pinCode ?? '',

      shippingName: this.selectedAddress?.name ?? '',
      shippingMobile: this.selectedAddress?.mobile ?? userInfo?.mobile,
      shippingCountry: 'India',
      shippingCountryLabel: 'India',
      shippingAddressLine1: this.selectedAddress?.address ?? '',
      shippingAddressLine2: this.selectedAddress?.addressLine2 ?? '',
      shippingCity: this.selectedAddress?.city ?? '',
      shippingState: this.selectedAddress?.state ?? '',
      shippingPinCode: this.selectedAddress?.pinCode ?? '',

      paymentMethod: this.selectedPaymentMethod?.id ?? '',
      // The order record keeps the method's English name regardless of UI language (it is stored
      // and shown back on invoices / admin screens, not re-translated there).
      paymentMethodLabel: this.selectedPaymentMethod ? (this.allPaymentMethodLabelsEn[this.selectedPaymentMethod.id] ?? '') : '',
      transactionId: '',

      paymentId: '',
      paymentSignature: '',
      paymentStatus: 'Pending',
      paymentStatusLabel: 'Pending',

      // These are authoritative on the backend (recomputed from the live
      // cart + coupon there), but sent through anyway so the DTO round-trips
      // cleanly and non-recomputed fields like shipping carry over.
      subTotalAmount: Number(this.subtotal) || 0,
      shippingAmount: Number(this.shipping) || 0,
      couponAmount: Number(this.couponDiscount) || 0,
      orderTotalAmt: Number(this.total) || 0,

      totalGstAmount: Math.round(this.gstTotal * 100) / 100,
      igst: 0,
      sgst: 0,
      cgst: 0,

      couponId: this.appliedCoupon?.id,
      couponCode: this.appliedCoupon?.couponCode ?? '',

      shippingDiscountAmount: 0,

      refundAmount: 0,
      refundNotes: '',
      refundStatus: '',

      customerProvideNote: '',

      isDelete: false,
    };

    this.isPlacingOrder = true;
    this.paymentError = '';

    this.buyOrderService.placeOrder(orderModel).subscribe({
      next: (res: any) => {
        this.isPlacingOrder = false;
        this.forgetCachedProducts();
        const order: BuyOrder = res?.order ?? res;
        this.placedOrder = order;
        this.orderId = order?.orderId ?? '';

        if (isRazorpay) {
          this.startRazorpayPayment(order);
        } else {
          this.finishCheckout();
        }
      },
      error: (err: any) => {
        this.isPlacingOrder = false;
        const detail = extractApiErrorMessage(err, this.translate.instant('cart.errors.orderNotPlaced'));
        if (isApiFieldError(err, 'Coupon')) {
          // The coupon was fine when applied, but can no longer be used (e.g. another customer just took its
          // last use). Take it off so the customer sees the real total, and let them decide.
          this.appliedCoupon = null;
          this.couponInput = '';
          this.couponError = detail;
          this.computeTotals();
          this.messageService.add({ severity: 'warn', summary: this.translate.instant('cart.errors.couponRemoved'), detail, life: 8000 });
        } else if (isApiFieldError(err, 'Delivery')) {
          // The store's delivery list changed since the address was checked: show what is not served now.
          this.checkDelivery(true);
          this.messageService.add({ severity: 'warn', summary: this.translate.instant('cart.delivery.cannotDeliverHere'), detail, life: 8000 });
        } else {
          this.messageService.add({ severity: 'error', summary: this.translate.instant('cart.errors.orderFailed'), detail });
        }
        this.cdr.markForCheck();
      }
    });
  }

  retryPayment() {
    if (this.isProcessingPayment) return;
    if (this.placedOrder) {
      this.startRazorpayPayment(this.placedOrder);
    }
  }

  private loadRazorpayCheckoutScript(): Promise<void> {
    if (!this.inBrowser) return Promise.reject(new Error('Not running in a browser'));
    if (typeof Razorpay !== 'undefined') return Promise.resolve();
    if (this.razorpayScriptPromise) return this.razorpayScriptPromise;

    this.razorpayScriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;

      // A blocked/hung request (ad-blocker, flaky network) never fires
      // onload *or* onerror, so without this the "Place Order" button is
      // stuck on "Waiting for payment..." forever with no way out.
      const timeoutId = setTimeout(() => {
        this.razorpayScriptPromise = null;
        reject(new Error('Timed out loading the Razorpay checkout script'));
      }, 15000);

      script.onload = () => {
        clearTimeout(timeoutId);
        resolve();
      };
      script.onerror = () => {
        clearTimeout(timeoutId);
        this.razorpayScriptPromise = null;
        reject(new Error('Failed to load the Razorpay checkout script'));
      };
      document.body.appendChild(script);
    });
    return this.razorpayScriptPromise;
  }

  private startRazorpayPayment(order: BuyOrder) {
    if (!order?.id) return;
    this.isProcessingPayment = true;
    this.paymentError = '';

    this.buyOrderService.initiateRazorpay(order.id).subscribe({
      next: (data: any) => {
        this.loadRazorpayCheckoutScript().then(() => {
          const options = {
            key: data.key,
            amount: data.amount,
            currency: data.currency,
            name: data.name || 'Order Payment',
            ...(data.image ? { image: data.image } : {}),
            order_id: data.orderId,
            prefill: {
              email: data.prefill?.email,
              contact: data.prefill?.contact
            },
            handler: (response: any) => this.verifyPayment(order, response),
            modal: {
              // The order (Pending payment) already exists server-side by the time Razorpay's
              // widget opens - dismissing it left the user stuck looking at their now-empty-ish
              // cart with no indication anything happened. Send them to the order they just
              // created instead, same place the order list's "View" button goes.
              ondismiss: () => {
                this.isProcessingPayment = false;
                this.messageService.add({
                  severity: 'warn',
                  summary: this.translate.instant('cart.errors.paymentCancelled'),
                  detail: this.translate.instant('cart.errors.paymentCancelledDetail'),
                });
                this.goto('buyOrders/' + (order.orderId || order.id));
              }
            }
          };

          const rzp = new Razorpay(options);
          rzp.on('payment.failed', (response: any) => {
            this.isProcessingPayment = false;
            this.paymentError = response?.error?.description || this.translate.instant('cart.errors.paymentFailed');
          });
          rzp.open();
        }).catch(() => {
          this.isProcessingPayment = false;
          this.paymentError = this.translate.instant('cart.errors.couldNotLoadGateway');
        });
      },
      error: (err: any) => {
        this.isProcessingPayment = false;
        this.paymentError = extractApiErrorMessage(err, this.translate.instant('cart.errors.couldNotStartPayment'));
      }
    });
  }

  private verifyPayment(order: BuyOrder, response: any) {
    this.buyOrderService.verifyRazorpayPayment({
      buyOrderId: order.id!,
      razorpayOrderId: response?.razorpay_order_id,
      razorpayPaymentId: response?.razorpay_payment_id,
      razorpaySignature: response?.razorpay_signature
    }).subscribe({
      next: (verifiedOrder: any) => {
        this.isProcessingPayment = false;
        this.placedOrder = verifiedOrder ?? order;
        this.orderId = this.placedOrder?.orderId ?? this.orderId;
        this.finishCheckout();
      },
      error: (err: any) => {
        this.isProcessingPayment = false;
        this.paymentError = extractApiErrorMessage(err, this.translate.instant('cart.errors.paymentVerificationFailed'));
      }
    });
  }

  // The product list / detail pages share one app-wide ProductStore that loads only once, so after an order they kept
  // showing the stock from before it ("Only 1 left" for a product just sold out) until a page refresh. The order has
  // taken its stock (for Pay Online too, before payment), so drop the cached products: the next visit loads them again.
  private forgetCachedProducts() {
    this.productStore.clearList();
    this.productStore.clearItem();
  }

  private finishCheckout() {
    this.currentStep = 4;
    this.helperService.scrollToTop();

    // Otherwise the next computeTotals() pass (triggered by the reload
    // below) sees subtotal=0 against the coupon's MinBill and surfaces a
    // "Coupon removed" message right under the success screen.
    this.appliedCoupon = null;
    this.couponInput = '';
    this.couponError = '';

    // Order placement clears the user's cart server-side - refresh the
    // (now empty) list so the cart page and any shared badge stay in sync.
    this.store.clearList();
    this.store.loadList({});
    BaseService.helperService.dataChange.next('cart-change');
  }

  downloadInvoice() {
    const order = this.placedOrder;
    if (!order?.id || !this.inBrowser) return;
    this.buyOrderService.downloadInvoice(order.id).subscribe((fileData: any) => {
      const blob = new Blob([fileData], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `Invoice_${order.orderId || order.id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(link.href);
    });
  }
}
