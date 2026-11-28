import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ImageDocument } from '../../../../core/model';
import { ImageDocumentsService } from '../imageDocuments.service';
import { ImageDocumentStore } from '../imageDocuments.store';
import { ImageDocumentsEditDialogComponent } from '../imageDocuments-edit/imageDocuments-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ImageDocumentsViewDialogComponent } from '../imageDocuments-view/imageDocuments-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-imageDocuments-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './imageDocuments-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class ImageDocumentsListComponent extends ListComponent<ImageDocument> {
    typeName = 'imageDocument';
    readonly store = inject(ImageDocumentStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public imageDocumentsService: ImageDocumentsService) {
        super(imageDocumentsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_imageDocuments_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'images', header: 'Images' }, 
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

        this.currentRoute = 'imageDocuments';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? ImageDocumentsViewDialogComponent : ImageDocumentsEditDialogComponent;
        return ImageDocumentsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: ImageDocument, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit ImageDocument';
                break;
            case 'pop_add':
                headerText = 'Add new ImageDocument';
                break;
            case 'pop_view':
                headerText = 'View ImageDocument';
                break;
        }
        return headerText;
    }
}
