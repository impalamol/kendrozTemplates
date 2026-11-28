import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ClientCategory } from '../../../../core/model';
import { ClientCategoriesService } from '../clientCategories.service';
import { ClientCategoryStore } from '../clientCategories.store';
import { ClientCategoriesEditDialogComponent } from '../clientCategories-edit/clientCategories-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ClientCategoriesViewDialogComponent } from '../clientCategories-view/clientCategories-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-clientCategories-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './clientCategories-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class ClientCategoriesListComponent extends ListComponent<ClientCategory> {
    typeName = 'clientCategory';
    readonly store = inject(ClientCategoryStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public clientCategoriesService: ClientCategoriesService) {
        super(clientCategoriesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_clientCategories_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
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

        this.currentRoute = 'clientCategories';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? ClientCategoriesViewDialogComponent : ClientCategoriesEditDialogComponent;
        return ClientCategoriesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: ClientCategory, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit ClientCategory';
                break;
            case 'pop_add':
                headerText = 'Add new ClientCategory';
                break;
            case 'pop_view':
                headerText = 'View ClientCategory';
                break;
        }
        return headerText;
    }
}
