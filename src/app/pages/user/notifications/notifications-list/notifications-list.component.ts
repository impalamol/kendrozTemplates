import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Notification } from '../../../../core/model';
import { NotificationsService } from '../notifications.service';
import { NotificationStore } from '../notifications.store';
import { NotificationsEditDialogComponent } from '../notifications-edit/notifications-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { NotificationsViewDialogComponent } from '../notifications-view/notifications-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-notifications-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './notifications-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class NotificationsListComponent extends ListComponent<Notification> {
    typeName = 'notification';
    readonly store = inject(NotificationStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public notificationsService: NotificationsService) {
        super(notificationsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_notifications_list';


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

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? NotificationsViewDialogComponent : NotificationsEditDialogComponent;
        return NotificationsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Notification, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Notification';
                break;
            case 'pop_add':
                headerText = 'Add new Notification';
                break;
            case 'pop_view':
                headerText = 'View Notification';
                break;
        }
        return headerText;
    }
}
