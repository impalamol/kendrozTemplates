import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Leadership } from '../../../../core/model';
import { LeadershipsService } from '../leaderships.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-leaderships-import',
  templateUrl: './leaderships-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class LeadershipsImportComponent extends ImportComponent<Leadership> {
  typeName = 'leadership';
  constructor(
    public router: Router,
    public leadershipsService: LeadershipsService) {
    super(leadershipsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'designation', header: 'Designation' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'uploadPhoto', header: 'UploadPhoto' }, 
			 {field: 'isActive', header: 'Is Active' }, 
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

    this.currentRoute = 'leaderships';
  }
}
