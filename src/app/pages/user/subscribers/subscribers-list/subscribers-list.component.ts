import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Subscriber } from '../../../../core/model';
import { SubscribersService } from '../subscribers.service';
import { SubscriberStore } from '../subscribers.store';
import { SubscribersEditDialogComponent } from '../subscribers-edit/subscribers-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { SubscribersViewDialogComponent } from '../subscribers-view/subscribers-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-subscribers-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './subscribers-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class SubscribersListComponent extends ListComponent<Subscriber> {
    typeName = 'subscriber';
    readonly store = inject(SubscriberStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public subscribersService: SubscribersService) {
        super(subscribersService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_subscribers_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'email', header: 'Email' }, 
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

        this.currentRoute = 'subscribers';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? SubscribersViewDialogComponent : SubscribersEditDialogComponent;
        return SubscribersViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Subscriber, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Subscriber';
                break;
            case 'pop_add':
                headerText = 'Add new Subscriber';
                break;
            case 'pop_view':
                headerText = 'View Subscriber';
                break;
        }
        return headerText;
    }
}
