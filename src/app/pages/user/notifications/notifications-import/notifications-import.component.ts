import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Notification } from '../../../../core/model';
import { NotificationsService } from '../notifications.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-notifications-import',
  templateUrl: './notifications-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class NotificationsImportComponent extends ImportComponent<Notification> {
  typeName = 'notification';
  constructor(
    public router: Router,
    public notificationsService: NotificationsService) {
    super(notificationsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name English' }, 
			 {field: 'url', header: 'Url' }, 
			 {field: 'validFrom', header: 'Valid From Date' }, 
			 {field: 'validTill', header: 'Valid To Date' }, 
			 {field: 'shortDescription', header: 'Short Description' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'isActive', header: 'Active' }, 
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

    this.currentRoute = 'notifications';
  }
}
