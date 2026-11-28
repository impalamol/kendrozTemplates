import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { PushNotificationMapper } from '../../../../core/model';
import { PushNotificationMappersService } from '../pushNotificationMappers.service';
import { PushNotificationMapperStore } from '../pushNotificationMappers.store';
import { PushNotificationMappersEditDialogComponent } from '../pushNotificationMappers-edit/pushNotificationMappers-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { PushNotificationMappersViewDialogComponent } from '../pushNotificationMappers-view/pushNotificationMappers-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-pushNotificationMappers-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './pushNotificationMappers-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class PushNotificationMappersListComponent extends ListComponent<PushNotificationMapper> {
    typeName = 'pushNotificationMapper';
    readonly store = inject(PushNotificationMapperStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public pushNotificationMappersService: PushNotificationMappersService) {
        super(pushNotificationMappersService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_pushNotificationMappers_list';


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

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? PushNotificationMappersViewDialogComponent : PushNotificationMappersEditDialogComponent;
        return PushNotificationMappersViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: PushNotificationMapper, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit PushNotificationMapper';
                break;
            case 'pop_add':
                headerText = 'Add new PushNotificationMapper';
                break;
            case 'pop_view':
                headerText = 'View PushNotificationMapper';
                break;
        }
        return headerText;
    }
}
