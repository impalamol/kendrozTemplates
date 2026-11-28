import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OrderDetail } from '../../../../core/model';
import { OrderDetailsService } from '../orderDetails.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-orderDetails-import',
  templateUrl: './orderDetails-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class OrderDetailsImportComponent extends ImportComponent<OrderDetail> {
  typeName = 'orderDetail';
  constructor(
    public router: Router,
    public orderDetailsService: OrderDetailsService) {
    super(orderDetailsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Item Name ' }, 
			 {field: 'orderId', header: 'Order Id' }, 
			 {field: 'productId', header: 'ProductId' }, 
			 {field: 'isRefund', header: 'Is Refunded' }, 
			 {field: 'qty', header: 'Quantity' }, 
			 {field: 'regularPrice', header: 'Regular Price' }, 
			 {field: 'salePrice', header: 'Sale Price' }, 
			 {field: 'regularShippingAmount', header: 'Shipping Amount' }, 
			 {field: 'couponDiscount', header: 'Coupon Discount' }, 
			 {field: 'refundedAmount', header: 'Refunded Amount' }, 
			 {field: 'igst', header: 'Igst' }, 
			 {field: 'sgst', header: 'Sgst' }, 
			 {field: 'cgst', header: 'Cgst' }, 
			 {field: 'totalGst', header: 'Total Gst' }, 
			 {field: 'totalAmount', header: 'Total Amount' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'minQty', header: 'Minimum Qty' }, 
			 {field: 'orderStatus', header: 'Order Status' }, 
			 {field: 'parentSku', header: 'Parent SKU' }, 
			 {field: 'igstAmount', header: 'IgstAmount' }, 
			 {field: 'sgstAmount', header: 'SgstAmount' }, 
			 {field: 'cgstAmount', header: 'CgstAmount' }, 
			 {field: 'totalGstPer', header: 'TotalGstPer' }, 
			 {field: 'gstType', header: 'GstType' }, 
			 {field: 'returnRequestDate', header: 'ReturnRequestDate' }, 
			 {field: 'returnReason', header: 'ReturnReason' }, 
			 {field: 'returnComment', header: 'ReturnComment' }, 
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

    this.currentRoute = 'orderDetails';
  }
}
