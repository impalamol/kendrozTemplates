import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { About } from '../../../../core/model';
import { AboutsService } from '../abouts.service';
import { AboutStore } from '../abouts.store';
import { AboutsEditDialogComponent } from '../abouts-edit/abouts-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { AboutsViewDialogComponent } from '../abouts-view/abouts-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-abouts-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './abouts-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class AboutsListComponent extends ListComponent<About> {
    typeName = 'about';
    readonly store = inject(AboutStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public aboutsService: AboutsService) {
        super(aboutsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_abouts_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'subTitle', header: 'Sub Title' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'foundedYear', header: 'Founded Year' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'address', header: 'Address' }, 
			 {field: 'locationUrl', header: 'Location Url' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'abouts';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? AboutsViewDialogComponent : AboutsEditDialogComponent;
        return AboutsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: About, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit About';
                break;
            case 'pop_add':
                headerText = 'Add new About';
                break;
            case 'pop_view':
                headerText = 'View About';
                break;
        }
        return headerText;
    }
}
