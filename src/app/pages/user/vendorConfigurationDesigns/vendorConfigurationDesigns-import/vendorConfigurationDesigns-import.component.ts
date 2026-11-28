import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { VendorConfigurationDesign } from '../../../../core/model';
import { VendorConfigurationDesignsService } from '../vendorConfigurationDesigns.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-vendorConfigurationDesigns-import',
  templateUrl: './vendorConfigurationDesigns-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class VendorConfigurationDesignsImportComponent extends ImportComponent<VendorConfigurationDesign> {
  typeName = 'vendorConfigurationDesign';
  constructor(
    public router: Router,
    public vendorConfigurationDesignsService: VendorConfigurationDesignsService) {
    super(vendorConfigurationDesignsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'tempDetail', header: 'Description' }, 
			 {field: 'logoImage', header: 'Logo Image' }, 
			 {field: 'faviconImage', header: 'Favicon Image' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'status', header: 'Status' }, 
			 {field: 'sellerState', header: 'SellerState' }, 
			 {field: 'allowCodPayment', header: 'AllowCodPayment' }, 
			 {field: 'paymentDetail', header: 'PaymentDetail' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

    this.currentRoute = 'vendorConfigurationDesigns';
  }
}
