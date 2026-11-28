import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Cart } from '../../../../core/model';
import { CartsService } from '../carts.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-carts-import',
  templateUrl: './carts-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class CartsImportComponent extends ImportComponent<Cart> {
  typeName = 'cart';
  constructor(
    public router: Router,
    public cartsService: CartsService) {
    super(cartsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Item Name ' }, 
			 {field: 'productId', header: 'ProductId' }, 
			 {field: 'qty', header: 'Quantity' }, 
			 {field: 'regularPrice', header: 'Regular Price' }, 
			 {field: 'salePrice', header: 'Sale Price' }, 
			 {field: 'couponDiscount', header: 'Coupon Discount' }, 
			 {field: 'igst', header: 'Igst' }, 
			 {field: 'sgst', header: 'Sgst' }, 
			 {field: 'cgst', header: 'Cgst' }, 
			 {field: 'totalGst', header: 'Total Gst' }, 
			 {field: 'totalAmount', header: 'Total Amount' }, 
			 {field: 'appUserId', header: 'App User Id' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'minQty', header: 'Minimum Qty' }, 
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

    this.currentRoute = 'carts';
  }
}
