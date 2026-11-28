import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { OurVideo } from '../../../../core/model';
import { OurVideosService } from '../ourVideos.service';
import { OurVideoStore } from '../ourVideos.store';
import { OurVideosEditDialogComponent } from '../ourVideos-edit/ourVideos-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { OurVideosViewDialogComponent } from '../ourVideos-view/ourVideos-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-ourVideos-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './ourVideos-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class OurVideosListComponent extends ListComponent<OurVideo> {
    typeName = 'ourVideo';
    readonly store = inject(OurVideoStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public ourVideosService: OurVideosService) {
        super(ourVideosService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_ourVideos_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'videoLink', header: 'Video Link' }, 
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

        this.currentRoute = 'ourVideos';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? OurVideosViewDialogComponent : OurVideosEditDialogComponent;
        return OurVideosViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: OurVideo, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit OurVideo';
                break;
            case 'pop_add':
                headerText = 'Add new OurVideo';
                break;
            case 'pop_view':
                headerText = 'View OurVideo';
                break;
        }
        return headerText;
    }
}
