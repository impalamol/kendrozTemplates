import { Injectable } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { BuyOrdersService as service } from '../../../core/service';
import { BuyOrder } from '../../../core/model';
import { catchError, map } from 'rxjs';

/** Shipment/Get: the courier tracking info for one order, if it has been booked by the admin yet. */
export interface ShipmentInfo {
  trackingNumber?: string | null;
  carrier?: string | null;
  estimatedDeliveryDate?: string | null;
  labelUrl?: string | null;
}

@Injectable({
  providedIn: 'root'
})

export class BuyOrdersService extends service {
  placeOrder(buyOrderData: BuyOrder) {
    return this.http.post<any>(this.apiUrl + 'AddOrder', buyOrderData)
      .pipe(
        map((response: any) => response?.data ?? response),
        catchError(this.handleError)
      );
  }

  // Customer cancels their own order (only before it ships). The API checks ownership and status.
  cancelOrder(payload: { id: number; reason: string; note?: string }) {
    return this.http.post<any>(this.apiUrl + 'CancelOrder', payload)
      .pipe(
        map((response: any) => response?.data ?? response),
        catchError(this.handleError)
      );
  }

  // Customer returns a quantity of a delivered item. orderDetailId is any returnable row of the product;
  // the API picks that many returnable units of it and refuses more than are left.
  // media: optional JSON list of photos/videos uploaded with fileUpload (BuyOrder/FileUpload).
  requestReturn(payload: { id: number; items: { orderDetailId: number; qty: number }[]; reason: string; note?: string; media?: string }) {
    return this.http.post<any>(this.apiUrl + 'RequestReturn', payload)
      .pipe(
        map((response: any) => response?.data ?? response),
        catchError(this.handleError)
      );
  }

  // Read-only: the customer can see tracking once the admin has booked a shipment, never create one.
  // Uses apiBaseUrl (not apiUrl): Shipment is a different controller/entity than BuyOrder.
  getShipmentForOrder(buyOrderId: number) {
    return this.http
      .post<any>(this.apiBaseUrl + 'Shipment/Get', { condition: { BuyOrderId: buyOrderId } })
      .pipe(
        map((response: any) => (response?.data ?? response)?.[0] ?? null),
        catchError(this.handleError)
      );
  }

  // Staff only - the API answers 403 to customers. Storefront customers use cancelOrder / requestReturn.
  updateOrderStatus(payload: { id: number; orderStatus: string; refundAmount?: number; refundNotes?: string }) {
    return this.http.post<any>(this.apiUrl + 'UpdateOrderStatus', payload)
      .pipe(
        map((response: any) => response?.data ?? response),
        catchError(this.handleError)
      );
  }

  initiateRazorpay(buyOrderId: number) {
    return this.http.post<any>(this.apiUrl + 'InitiateRazorpay', { buyOrderId })
      .pipe(
        map((response: any) => response?.data ?? response),
        catchError(this.handleError)
      );
  }

  verifyRazorpayPayment(payload: {
    buyOrderId: number;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    return this.http.post<any>(this.apiUrl + 'VerifyRazorpayPayment', payload)
      .pipe(
        map((response: any) => response?.data ?? response),
        catchError(this.handleError)
      );
  }

  downloadInvoice(id: number) {
    const httpOptions = {
      responseType: 'blob' as 'json',
      headers: new HttpHeaders({ 'Content-type': 'application/json' })
    };
    return this.http.post(this.apiUrl + 'GenerateInvoicePdf', { id }, httpOptions)
      .pipe(catchError(this.handleError));
  }
}
