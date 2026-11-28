import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AppUser } from '../../../../core/model';
import { AppUsersService } from '../appUsers.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-appUsers-import',
  templateUrl: './appUsers-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class AppUsersImportComponent extends ImportComponent<AppUser> {
  typeName = 'appUser';
  constructor(
    public router: Router,
    public appUsersService: AppUsersService) {
    super(appUsersService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Vendor Name' }, 
			 {field: 'email', header: 'Email' }, 
			 {field: 'isActive', header: 'IsActive' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'password', header: 'Password Hash' }, 
			 {field: 'photo', header: 'Photo' }, 
			 {field: 'gender', header: 'Gender' }, 
			 {field: 'birthDate', header: 'Birth Date' }, 
			 {field: 'lastLogin', header: 'Last Login' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'defaultLanguage', header: 'Default Language' }, 
			 {field: 'roleId', header: 'Role' }, 
			 {field: 'roleName', header: 'Role' }, 
			 {field: 'isAdmin', header: 'IsAdmin' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

    this.currentRoute = 'appUsers';
  }
}
