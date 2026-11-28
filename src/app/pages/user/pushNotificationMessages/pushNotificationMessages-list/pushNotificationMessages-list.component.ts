import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { PushNotificationMessage } from '../../../../core/model';
import { PushNotificationMessagesService } from '../pushNotificationMessages.service';
import { PushNotificationMessageStore } from '../pushNotificationMessages.store';
import { PushNotificationMessagesEditDialogComponent } from '../pushNotificationMessages-edit/pushNotificationMessages-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { PushNotificationMessagesViewDialogComponent } from '../pushNotificationMessages-view/pushNotificationMessages-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-pushNotificationMessages-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './pushNotificationMessages-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class PushNotificationMessagesListComponent extends ListComponent<PushNotificationMessage> {
    typeName = 'pushNotificationMessage';
    readonly store = inject(PushNotificationMessageStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public pushNotificationMessagesService: PushNotificationMessagesService) {
        super(pushNotificationMessagesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_pushNotificationMessages_list';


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

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? PushNotificationMessagesViewDialogComponent : PushNotificationMessagesEditDialogComponent;
        return PushNotificationMessagesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: PushNotificationMessage, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit PushNotificationMessage';
                break;
            case 'pop_add':
                headerText = 'Add new PushNotificationMessage';
                break;
            case 'pop_view':
                headerText = 'View PushNotificationMessage';
                break;
        }
        return headerText;
    }
}
