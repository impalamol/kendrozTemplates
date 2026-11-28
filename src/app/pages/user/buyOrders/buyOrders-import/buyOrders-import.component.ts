import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { BuyOrder } from '../../../../core/model';
import { BuyOrdersService } from '../buyOrders.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-buyOrders-import',
  templateUrl: './buyOrders-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class BuyOrdersImportComponent extends ImportComponent<BuyOrder> {
  typeName = 'buyOrder';
  constructor(
    public router: Router,
    public buyOrdersService: BuyOrdersService) {
    super(buyOrdersService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'orderId', header: 'Order Id' }, 
			 {field: 'orderStatus', header: 'Order Status' }, 
			 {field: 'appUserId', header: 'App User Id' }, 
			 {field: 'billingName', header: 'Billing Name' }, 
			 {field: 'billingEmailId', header: 'Billing Email Id' }, 
			 {field: 'billingMobile', header: 'Billing Mobile' }, 
			 {field: 'billingCountry', header: 'Billing Country' }, 
			 {field: 'billingAddressLine1', header: 'Billing Address' }, 
			 {field: 'billingAddressLine2', header: 'Billing Address Line 2' }, 
			 {field: 'billingCity', header: 'Billing City' }, 
			 {field: 'billingState', header: 'Billing State' }, 
			 {field: 'billingPinCode', header: 'Billing Pincode' }, 
			 {field: 'paymentMethod', header: 'Payment Method' }, 
			 {field: 'transactionId', header: 'Transaction Id' }, 
			 {field: 'shippingName', header: 'Shipping Name' }, 
			 {field: 'shippingMobile', header: 'Shipping Mobile' }, 
			 {field: 'shippingCountry', header: 'Shipping Country' }, 
			 {field: 'shippingAddressLine1', header: 'Shipping Address' }, 
			 {field: 'shippingAddressLine2', header: 'Shipping Address Line 2' }, 
			 {field: 'shippingCity', header: 'Shipping City' }, 
			 {field: 'shippingState', header: 'Shipping State' }, 
			 {field: 'shippingPinCode', header: 'Shipping Pincode' }, 
			 {field: 'customerProvideNote', header: 'Customer ProvideNote' }, 
			 {field: 'subTotalAmount', header: 'Items SubTotal' }, 
			 {field: 'couponAmount', header: 'Coupon Amount' }, 
			 {field: 'shippingAmount', header: 'Shipping Amount' }, 
			 {field: 'totalGstAmount', header: 'GST' }, 
			 {field: 'orderTotalAmt', header: 'Order Total Amt' }, 
			 {field: 'couponId', header: 'Coupon Id' }, 
			 {field: 'couponCode', header: 'Coupon Code' }, 
			 {field: 'refundNotes', header: 'Refund Notes' }, 
			 {field: 'refundAmount', header: 'Refund Amount' }, 
			 {field: 'refundStatus', header: 'Refund Status' }, 
			 {field: 'shippingDiscountAmount', header: 'Shipping Discount Amount' }, 
			 {field: 'paymentId', header: 'PaymentId' }, 
			 {field: 'paymentSignature', header: 'PaymentSignature' }, 
			 {field: 'paymentStatus', header: 'PaymentStatus' }, 
			 {field: 'igst', header: 'Igst' }, 
			 {field: 'sgst', header: 'Sgst' }, 
			 {field: 'cgst', header: 'Sgst' }, 
			 {field: 'reamrk', header: 'Remark' }, 
			 {field: 'deliveredDate', header: 'DeliveredDate' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

    this.currentRoute = 'buyOrders';
  }
}
