import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { OurClient } from '../../../../core/model';
import { OurClientsService } from '../ourClients.service';
import { OurClientStore } from '../ourClients.store';
import { OurClientsEditDialogComponent } from '../ourClients-edit/ourClients-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { OurClientsViewDialogComponent } from '../ourClients-view/ourClients-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-ourClients-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './ourClients-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class OurClientsListComponent extends ListComponent<OurClient> {
    typeName = 'ourClient';
    readonly store = inject(OurClientStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public ourClientsService: OurClientsService) {
        super(ourClientsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_ourClients_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'isActive', header: 'Is Active' }, 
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

        this.currentRoute = 'ourClients';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? OurClientsViewDialogComponent : OurClientsEditDialogComponent;
        return OurClientsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: OurClient, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit OurClient';
                break;
            case 'pop_add':
                headerText = 'Add new OurClient';
                break;
            case 'pop_view':
                headerText = 'View OurClient';
                break;
        }
        return headerText;
    }
}
