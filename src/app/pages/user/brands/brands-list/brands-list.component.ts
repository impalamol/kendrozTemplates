import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Brand } from '../../../../core/model';
import { BrandsService } from '../brands.service';
import { BrandStore } from '../brands.store';
import { BrandsEditDialogComponent } from '../brands-edit/brands-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { BrandsViewDialogComponent } from '../brands-view/brands-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-brands-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './brands-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class BrandsListComponent extends ListComponent<Brand> {
    typeName = 'brand';
    readonly store = inject(BrandStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public brandsService: BrandsService) {
        super(brandsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_brands_list';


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

        this.currentRoute = 'brands';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BrandsViewDialogComponent : BrandsEditDialogComponent;
        return BrandsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Brand, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Brand';
                break;
            case 'pop_add':
                headerText = 'Add new Brand';
                break;
            case 'pop_view':
                headerText = 'View Brand';
                break;
        }
        return headerText;
    }
}
