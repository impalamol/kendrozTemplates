import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PrivacyPolicy } from '../../../../core/model';
import { PrivacyPoliciesService } from '../privacyPolicies.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-privacyPolicies-import',
  templateUrl: './privacyPolicies-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class PrivacyPoliciesImportComponent extends ImportComponent<PrivacyPolicy> {
  typeName = 'privacyPolicy';
  constructor(
    public router: Router,
    public privacyPoliciesService: PrivacyPoliciesService) {
    super(privacyPoliciesService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'subTitle', header: 'Sub Title' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'image', header: 'Image' }, 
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

    this.currentRoute = 'privacyPolicies';
  }
}
