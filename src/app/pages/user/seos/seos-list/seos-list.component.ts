import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Seo } from '../../../../core/model';
import { SeosService } from '../seos.service';
import { SeoStore } from '../seos.store';
import { SeosEditDialogComponent } from '../seos-edit/seos-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { SeosViewDialogComponent } from '../seos-view/seos-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-seos-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './seos-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class SeosListComponent extends ListComponent<Seo> {
    typeName = 'seo';
    readonly store = inject(SeoStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public seosService: SeosService) {
        super(seosService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_seos_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'title', header: 'Title' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'keyWords', header: 'KeyWords' }, 
			 {field: 'imageUrl', header: 'ImageUrl' }, 
			 {field: 'url', header: 'Url' }, 
			 {field: 'mainUrl', header: 'MainUrl' }, 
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

        this.currentRoute = 'seos';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? SeosViewDialogComponent : SeosEditDialogComponent;
        return SeosViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Seo, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Seo';
                break;
            case 'pop_add':
                headerText = 'Add new Seo';
                break;
            case 'pop_view':
                headerText = 'View Seo';
                break;
        }
        return headerText;
    }
}
