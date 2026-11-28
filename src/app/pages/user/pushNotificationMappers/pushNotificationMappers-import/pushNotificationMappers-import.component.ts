import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PushNotificationMapper } from '../../../../core/model';
import { PushNotificationMappersService } from '../pushNotificationMappers.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-pushNotificationMappers-import',
  templateUrl: './pushNotificationMappers-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class PushNotificationMappersImportComponent extends ImportComponent<PushNotificationMapper> {
  typeName = 'pushNotificationMapper';
  constructor(
    public router: Router,
    public pushNotificationMappersService: PushNotificationMappersService) {
    super(pushNotificationMappersService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Subject' }, 
			 {field: 'token', header: 'Token' }, 
			 {field: 'appUserId', header: 'User Id' }, 
			 {field: 'lastUsedDate', header: 'LastUsedDate' }, 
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

    this.currentRoute = 'pushNotificationMappers';
  }
}
