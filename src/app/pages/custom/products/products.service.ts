import { Injectable } from '@angular/core';
import { ProductsService as service } from '../../../core/service';
import { map, catchError } from 'rxjs';

/** BaseApi Shipment/EstimateDeliveryCost: a rough Delhivery delivery cost for one product to a pincode. */
export interface DeliveryCostEstimate {
  available: boolean;
  amount: number | null;
  message: string | null;
}

@Injectable({
  providedIn: 'root'
})

export class ProductsService extends service {

  /** The product page's "check delivery cost" widget - only ever available when the product's vendor has
   *  Delhivery configured as their active delivery partner; otherwise available comes back false. */
  estimateDeliveryCost(productId: number, pinCode: string) {
    return this.http.post<any>(this.apiBaseUrl + 'Shipment/EstimateDeliveryCost', { productId, pinCode })
      .pipe(
        map((res): DeliveryCostEstimate => res?.data ?? res),
        catchError(this.handleError)
      );
  }

  getProductRelatedDataById(inputId: string, lang: string) {
    return this.http.post(this.apiUrl + 'GetProductRelatedDataById', { inputId, lang })
      .pipe(
        map((response: any) => response?.data ?? response),
        catchError(this.handleError)
      );
  }

  getProductVariableMapperData(condition: Record<string, any>) {
    return this.http.post(this.apiUrl + 'GetProductVariableMapperData', { form: null, condition })
      .pipe(
        map((response: any) => response?.data ?? response),
        catchError(this.handleError)
      );
  }

}
