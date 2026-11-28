import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { WishList } from '../../../../core/model';
import { WishListsService } from '../wishLists.service';
import { WishListStore } from '../wishLists.store';
import { WishListsEditDialogComponent } from '../wishLists-edit/wishLists-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { WishListsViewDialogComponent } from '../wishLists-view/wishLists-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-wishLists-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './wishLists-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class WishListsListComponent extends ListComponent<WishList> {
    typeName = 'wishList';
    readonly store = inject(WishListStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public wishListsService: WishListsService) {
        super(wishListsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_wishLists_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'regularPrice', header: 'Regular Price' }, 
			 {field: 'salePrice', header: 'Sale Price' }, 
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

        this.currentRoute = 'wishLists';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? WishListsViewDialogComponent : WishListsEditDialogComponent;
        return WishListsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: WishList, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit WishList';
                break;
            case 'pop_add':
                headerText = 'Add new WishList';
                break;
            case 'pop_view':
                headerText = 'View WishList';
                break;
        }
        return headerText;
    }
}
