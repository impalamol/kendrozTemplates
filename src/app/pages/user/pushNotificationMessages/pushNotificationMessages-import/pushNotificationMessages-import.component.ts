import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PushNotificationMessage } from '../../../../core/model';
import { PushNotificationMessagesService } from '../pushNotificationMessages.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-pushNotificationMessages-import',
  templateUrl: './pushNotificationMessages-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class PushNotificationMessagesImportComponent extends ImportComponent<PushNotificationMessage> {
  typeName = 'pushNotificationMessage';
  constructor(
    public router: Router,
    public pushNotificationMessagesService: PushNotificationMessagesService) {
    super(pushNotificationMessagesService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'body', header: 'Body' }, 
			 {field: 'imageUrl', header: 'Image Url' }, 
			 {field: 'jsonData', header: 'Json Data' }, 
			 {field: 'sentUserIds', header: 'Sent UserIds' }, 
			 {field: 'failUserIds', header: 'Fail UserIds' }, 
			 {field: 'isRead', header: 'IsRead' }, 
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

    this.currentRoute = 'pushNotificationMessages';
  }
}
