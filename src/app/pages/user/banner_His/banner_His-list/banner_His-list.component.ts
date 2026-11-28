import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Banner_Hi } from '../../../../core/model';
import { Banner_HisService } from '../banner_His.service';
import { Banner_HiStore } from '../banner_His.store';
import { Banner_HisEditDialogComponent } from '../banner_His-edit/banner_His-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { Banner_HisViewDialogComponent } from '../banner_His-view/banner_His-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-banner_His-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './banner_His-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class Banner_HisListComponent extends ListComponent<Banner_Hi> {
    typeName = 'banner_Hi';
    readonly store = inject(Banner_HiStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public banner_HisService: Banner_HisService) {
        super(banner_HisService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_banner_His_list';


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

        this.currentRoute = 'banner_His';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? Banner_HisViewDialogComponent : Banner_HisEditDialogComponent;
        return Banner_HisViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Banner_Hi, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Banner_Hi';
                break;
            case 'pop_add':
                headerText = 'Add new Banner_Hi';
                break;
            case 'pop_view':
                headerText = 'View Banner_Hi';
                break;
        }
        return headerText;
    }
}
