import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Enquiry } from '../../../../core/model';
import { EnquiriesService } from '../enquiries.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-enquiries-import',
  templateUrl: './enquiries-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class EnquiriesImportComponent extends ImportComponent<Enquiry> {
  typeName = 'enquiry';
  constructor(
    public router: Router,
    public enquiriesService: EnquiriesService) {
    super(enquiriesService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'email', header: 'Email' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'location', header: 'Location' }, 
			 {field: 'company', header: 'Company Name' }, 
			 {field: 'role', header: 'Role' }, 
			 {field: 'industrieId', header: 'Select Industrie' }, 
			 {field: 'industrieName', header: 'Select Industrie' }, 
			 {field: 'otherIndusrtri', header: 'other Industrie' }, 
			 {field: 'productId', header: 'Select Product' }, 
			 {field: 'productName', header: 'Select Product' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'enquiryType', header: 'EnquiryType' }, 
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

    this.currentRoute = 'enquiries';
  }
}
