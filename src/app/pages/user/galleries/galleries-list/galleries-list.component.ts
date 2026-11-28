import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Gallery } from '../../../../core/model';
import { GalleriesService } from '../galleries.service';
import { GalleryStore } from '../galleries.store';
import { GalleriesEditDialogComponent } from '../galleries-edit/galleries-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { GalleriesViewDialogComponent } from '../galleries-view/galleries-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-galleries-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './galleries-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class GalleriesListComponent extends ListComponent<Gallery> {
    typeName = 'gallery';
    readonly store = inject(GalleryStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public galleriesService: GalleriesService) {
        super(galleriesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_galleries_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'photo', header: 'Photo' }, 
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

        this.currentRoute = 'galleries';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? GalleriesViewDialogComponent : GalleriesEditDialogComponent;
        return GalleriesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Gallery, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Gallery';
                break;
            case 'pop_add':
                headerText = 'Add new Gallery';
                break;
            case 'pop_view':
                headerText = 'View Gallery';
                break;
        }
        return headerText;
    }
}
