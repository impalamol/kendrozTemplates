import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { BillingAddress } from '../../../../core/model';
import { BillingAddressesService } from '../billingAddresses.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-billingAddresses-import',
  templateUrl: './billingAddresses-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class BillingAddressesImportComponent extends ImportComponent<BillingAddress> {
  typeName = 'billingAddress';
  constructor(
    public router: Router,
    public billingAddressesService: BillingAddressesService) {
    super(billingAddressesService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'emailId', header: 'Email Id' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'address', header: 'Address' }, 
			 {field: 'addressLine2', header: 'AddressLine2' }, 
			 {field: 'city', header: 'City' }, 
			 {field: 'state', header: 'State' }, 
			 {field: 'district', header: 'District' }, 
			 {field: 'pinCode', header: 'Pin Code' }, 
			 {field: 'isDefaultAddress', header: 'IsDefault Address' }, 
			 {field: 'appUserId', header: 'App User Id' }, 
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

    this.currentRoute = 'billingAddresses';
  }
}
