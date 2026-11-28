import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ForgetPassword } from '../../../../core/model';
import { ForgetPasswordsService } from '../forgetPasswords.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-forgetPasswords-import',
  templateUrl: './forgetPasswords-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class ForgetPasswordsImportComponent extends ImportComponent<ForgetPassword> {
  typeName = 'forgetPassword';
  constructor(
    public router: Router,
    public forgetPasswordsService: ForgetPasswordsService) {
    super(forgetPasswordsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'expiryDate', header: 'Expiry Date' }, 
			 {field: 'secretCode ', header: 'Secret Code ' }, 
			 {field: 'emailId', header: 'Email Id' }, 
			 {field: 'isActive', header: 'Is Active' }, 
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

    this.currentRoute = 'forgetPasswords';
  }
}
