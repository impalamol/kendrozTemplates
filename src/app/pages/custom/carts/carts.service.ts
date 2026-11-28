import { Injectable } from '@angular/core';
import { catchError, map, switchMap } from 'rxjs/operators';
import { Cart } from '../../../core/model';
import { CartsService as service } from '../../../core/service/carts.service';

/** BaseApi Coupon/CheckUsage. */
export interface CouponUsageCheck {
    couponId: number;
    usageLimit: number | null;
    timesUsed: number;
    remaining: number | null;
    isUsedUp: boolean;
    /** False with the reason in message: inactive, not started, expired, bill below minimum, usage limit reached. */
    isValid: boolean;
    /** English reason (used only as a fallback); prefer messageKey to show a translated reason. */
    message: string | null;
    /** Stable reason code to translate: NOT_AVAILABLE, NOT_STARTED, EXPIRED, MIN_BILL, USAGE_LIMIT, NOT_APPLICABLE. */
    messageKey?: string | null;
    /** What the coupon takes off (0 when not valid), on the cart items it covers. */
    discount: number;
    /** The part of the cart the coupon covers (its brands, categories, collections or products); null when not known. */
    eligibleSubTotal?: number | null;
    /** Per cart item (in the order sent): whether the coupon covers it; null when no items were sent. */
    covered?: boolean[] | null;
}

/** BaseApi Location/CheckDelivery: is the address served, per product, and which GST applies there. */
export interface DeliveryCheck {
    pinCode: string;
    /** False while the store has no pincode list: everything is delivered. */
    checkEnabled: boolean;
    /** The store delivers to this pincode. */
    deliverable: boolean;
    /** The pincode is served and so is every product in the cart. */
    allDeliverable: boolean;
    city: string | null;
    state: string | null;
    country: string | null;
    deliveryDays: number | null;
    /**
     * INTRA = CGST + SGST (the store's own state), INTER = IGST (another state), EXPORT = no GST,
     * UNKNOWN = the pincode's state is not known yet (not in the store's pincode list) - shown as plain "GST".
     */
    supplyType: 'INTRA' | 'INTER' | 'EXPORT' | 'UNKNOWN';
    sellerStateConfigured: boolean;
    message: string | null;
    items: { productId: number; name: string | null; deliverable: boolean; message: string | null }[];
}

/** BaseApi Shipment/EstimateCartDeliveryCost: Location/CheckDelivery's own answer for the caller's cart, plus a
 *  real carrier shipping quote for it - one call instead of two when an address is picked at checkout. */
export interface CartDeliveryCheck extends DeliveryCheck {
    shippingAvailable: boolean;
    shippingAmount: number | null;
    shippingMessage: string | null;
}


@Injectable({
    providedIn: 'root'
})

export class CartsService extends service {
    cartQuantityUpdate(cartModel:any,type:any) {
        const form = {'form': cartModel};
        return this.http.post(this.apiUrl + 'CartQuantityUpdate', cartModel)
        .pipe(
          map(data => {
            return data;
          }),
          catchError(this.handleError)
        );
      }

      deleteItem(item:Cart) {
        return this.http.post(this.apiUrl + 'Remove', item)
        .pipe(
            map(data => {
            return data;
          }),
          catchError(this.handleError)
          );
      }

      /** Whether the coupon can be used on this cart (dates, minimum bill, usage limit - the API's rules), and why not. */
      /**
       * Items: the cart's lines (product and amount). A coupon chosen for brands, categories, collections or products is
       * worked out on the items it covers, so the API needs them; without them it uses subTotal alone.
       */
      checkCouponUsage(couponId: number, subTotal: number, items?: { productId: string; amount: number }[]) {
        // The API wraps every reply as { success, data, ... }.
        return this.http.post<any>(this.apiBaseUrl + 'Coupon/CheckUsage', { couponId, subTotal, items })
          .pipe(
            map((res): CouponUsageCheck => res?.data ?? res),
            catchError(this.handleError)
          );
      }

      /** Whether the cart may offer Cash on Delivery (Configuration ALLOWCODPAYMENT, checked again at checkout). */
      getPaymentOptions() {
        // The API wraps every reply as { success, data, ... }.
        return this.http.post<any>(this.apiBaseUrl + 'Configuration/GetPaymentOptions', {})
          .pipe(
            map((res): { allowCodPayment: boolean } => res?.data ?? res),
            catchError(this.handleError)
          );
      }

      /** Whether the caller's cart can be delivered to this address, and which GST applies (checked again at checkout). */
      checkDelivery(pinCode: string, state?: string | null) {
        // The API wraps every reply as { success, data, ... }.
        return this.http.post<any>(this.apiBaseUrl + 'Location/CheckDelivery', { pinCode, state })
          .pipe(
            map((res): DeliveryCheck => res?.data ?? res),
            catchError(this.handleError)
          );
      }

      /** Each product's shipping per unit (BaseApi Cart/ShippingRates); the order charges it times the quantity. */
      shippingRates(productIds: string[]) {
        return this.http.post<any>(this.apiUrl + 'ShippingRates', { productIds })
          .pipe(
            map((res): { productId: string; shippingAmount: number }[] => res?.data ?? res ?? []),
            catchError(this.handleError)
          );
      }

      /** Delivery/GST for the selected address, plus a real carrier shipping quote for the whole cart - replaces
       *  the static per-product shipping total once a shipping address is picked at checkout. */
      checkCartDelivery(pinCode: string, state?: string | null) {
        return this.http.post<any>(this.apiBaseUrl + 'Shipment/EstimateCartDeliveryCost', { pinCode, state })
          .pipe(
            map((res): CartDeliveryCheck => res?.data ?? res),
            catchError(this.handleError)
          );
      }

      applyCouponLogic(couponName:any,appUserId:any,couponAction:any) {
        const form = {'couponName':couponName,'appUserId':appUserId,'couponAction':couponAction};
        return this.http.post(this.apiUrl + 'ApplyCouponLogic', form)
        .pipe(
            map(data => {
              return data;
            }),
            catchError(this.handleError)
          );
      }
}
