import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Vendor } from '../../../../core/model';
import { VendorsService } from '../vendors.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-vendors-import',
  templateUrl: './vendors-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class VendorsImportComponent extends ImportComponent<Vendor> {
  typeName = 'vendor';
  constructor(
    public router: Router,
    public vendorsService: VendorsService) {
    super(vendorsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Vendor Name' }, 
			 {field: 'vendorCode', header: 'Vendor Code' }, 
			 {field: 'businessType', header: 'Business Type' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'domain', header: 'Domain' }, 
			 {field: 'email', header: 'Email' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'addressLine', header: 'Address Line' }, 
			 {field: 'city', header: 'City' }, 
			 {field: 'state', header: 'State' }, 
			 {field: 'country', header: 'Country' }, 
			 {field: 'pincode', header: 'Pincode' }, 
			 {field: 'gstNumber', header: 'Gst Number' }, 
			 {field: 'commissionPercent', header: 'Commission Percent' }, 
			 {field: 'subscriptionPlan', header: 'Subscription Plan' }, 
			 {field: 'subscriptionExpiryDate', header: 'Subscription ExpiryDate' }, 
			 {field: 'isApproved', header: 'IsApproved' }, 
			 {field: 'isActive', header: 'IsActive' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'password', header: 'Password Hash' }, 
			 {field: 'photo', header: 'Photo' }, 
			 {field: 'roleId', header: 'Role' }, 
			 {field: 'roleName', header: 'Role' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

    this.currentRoute = 'vendors';
  }
}
