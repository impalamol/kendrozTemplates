import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { SchemaDetail } from '../../../../core/model';
import { SchemaDetailsService } from '../schemaDetails.service';
import { SchemaDetailStore } from '../schemaDetails.store';
import { SchemaDetailsEditDialogComponent } from '../schemaDetails-edit/schemaDetails-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { SchemaDetailsViewDialogComponent } from '../schemaDetails-view/schemaDetails-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-schemaDetails-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './schemaDetails-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class SchemaDetailsListComponent extends ListComponent<SchemaDetail> {
    typeName = 'schemaDetail';
    readonly store = inject(SchemaDetailStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public schemaDetailsService: SchemaDetailsService) {
        super(schemaDetailsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_schemaDetails_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'title', header: 'Title' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'schemaId', header: 'SchemaID' }, 
			 {field: 'type', header: 'Type' }, 
			 {field: 'imageUrl', header: 'ImageUrl' }, 
			 {field: 'url', header: 'Url' }, 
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

        this.currentRoute = 'schemaDetails';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? SchemaDetailsViewDialogComponent : SchemaDetailsEditDialogComponent;
        return SchemaDetailsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: SchemaDetail, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit SchemaDetail';
                break;
            case 'pop_add':
                headerText = 'Add new SchemaDetail';
                break;
            case 'pop_view':
                headerText = 'View SchemaDetail';
                break;
        }
        return headerText;
    }
}
