import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Banner } from '../../../../core/model';
import { BannersService } from '../banners.service';
import { BannerStore } from '../banners.store';
import { BannersEditDialogComponent } from '../banners-edit/banners-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { BannersViewDialogComponent } from '../banners-view/banners-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-banners-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './banners-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class BannersListComponent extends ListComponent<Banner> {
    typeName = 'banner';
    readonly store = inject(BannerStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public bannersService: BannersService) {
        super(bannersService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_banners_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'subTitle', header: 'SubTitle' }, 
			 {field: 'shortDescription', header: 'ShortDescription' }, 
			 {field: 'isActive', header: 'Is Active' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'url', header: 'Url' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'buttonText', header: 'ButtonText' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'banners';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BannersViewDialogComponent : BannersEditDialogComponent;
        return BannersViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Banner, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Banner';
                break;
            case 'pop_add':
                headerText = 'Add new Banner';
                break;
            case 'pop_view':
                headerText = 'View Banner';
                break;
        }
        return headerText;
    }
}
