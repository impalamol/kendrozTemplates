import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Banner_Mr } from '../../../../core/model';
import { Banner_MrsService } from '../banner_Mrs.service';
import { Banner_MrStore } from '../banner_Mrs.store';
import { Banner_MrsEditDialogComponent } from '../banner_Mrs-edit/banner_Mrs-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { Banner_MrsViewDialogComponent } from '../banner_Mrs-view/banner_Mrs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-banner_Mrs-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './banner_Mrs-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class Banner_MrsListComponent extends ListComponent<Banner_Mr> {
    typeName = 'banner_Mr';
    readonly store = inject(Banner_MrStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public banner_MrsService: Banner_MrsService) {
        super(banner_MrsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_banner_Mrs_list';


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

        this.currentRoute = 'banner_Mrs';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? Banner_MrsViewDialogComponent : Banner_MrsEditDialogComponent;
        return Banner_MrsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Banner_Mr, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Banner_Mr';
                break;
            case 'pop_add':
                headerText = 'Add new Banner_Mr';
                break;
            case 'pop_view':
                headerText = 'View Banner_Mr';
                break;
        }
        return headerText;
    }
}
