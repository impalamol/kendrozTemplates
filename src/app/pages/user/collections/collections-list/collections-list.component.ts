import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Collection } from '../../../../core/model';
import { CollectionsService } from '../collections.service';
import { CollectionStore } from '../collections.store';
import { CollectionsEditDialogComponent } from '../collections-edit/collections-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { CollectionsViewDialogComponent } from '../collections-view/collections-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-collections-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './collections-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class CollectionsListComponent extends ListComponent<Collection> {
    typeName = 'collection';
    readonly store = inject(CollectionStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public collectionsService: CollectionsService) {
        super(collectionsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_collections_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'icon', header: 'Icon Attachment' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'isShowHome', header: 'Is Display In Home Page' }, 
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

        this.currentRoute = 'collections';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? CollectionsViewDialogComponent : CollectionsEditDialogComponent;
        return CollectionsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Collection, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Collection';
                break;
            case 'pop_add':
                headerText = 'Add new Collection';
                break;
            case 'pop_view':
                headerText = 'View Collection';
                break;
        }
        return headerText;
    }
}
