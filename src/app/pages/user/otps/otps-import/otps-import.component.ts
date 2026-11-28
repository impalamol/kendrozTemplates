import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Otp } from '../../../../core/model';
import { OtpsService } from '../otps.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-otps-import',
  templateUrl: './otps-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class OtpsImportComponent extends ImportComponent<Otp> {
  typeName = 'otp';
  constructor(
    public router: Router,
    public otpsService: OtpsService) {
    super(otpsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'mobileNo', header: 'Mobile Number' }, 
			 {field: 'email', header: 'Email' }, 
			 {field: 'otpNo', header: 'OTP Number' }, 
			 {field: 'expiryDate', header: 'ExpiryDate' }, 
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

    this.currentRoute = 'otps';
  }
}
