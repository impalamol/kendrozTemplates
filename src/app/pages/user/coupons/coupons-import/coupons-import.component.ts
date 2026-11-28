import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Coupon } from '../../../../core/model';
import { CouponsService } from '../coupons.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-coupons-import',
  templateUrl: './coupons-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class CouponsImportComponent extends ImportComponent<Coupon> {
  typeName = 'coupon';
  constructor(
    public router: Router,
    public couponsService: CouponsService) {
    super(couponsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'couponCode', header: 'Coupon Code' }, 
			 {field: 'discountType', header: 'Discount Type' }, 
			 {field: 'discount', header: 'Discount' }, 
			 {field: 'minBill', header: 'Minimum Bill' }, 
			 {field: 'maxDiscount', header: 'Discount Max Amt' }, 
			 {field: 'validFrom', header: 'Valid From Date' }, 
			 {field: 'validTill', header: 'Valid To Date' }, 
			 {field: 'usageLimit', header: 'Usage Limit' }, 
			 {field: 'isActive', header: 'Is Active' }, 
			 {field: 'productIds', header: 'Related Products' },
			 {field: 'productName', header: 'Related Product' }, 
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

    this.currentRoute = 'coupons';
  }
}
