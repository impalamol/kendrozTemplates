import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Enquiry } from '../../../../core/model';
import { EnquiriesService } from '../enquiries.service';
import { EnquiryStore } from '../enquiries.store';
import { EnquiriesEditDialogComponent } from '../enquiries-edit/enquiries-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { EnquiriesViewDialogComponent } from '../enquiries-view/enquiries-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-enquiries-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './enquiries-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class EnquiriesListComponent extends ListComponent<Enquiry> {
    typeName = 'enquiry';
    readonly store = inject(EnquiryStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public enquiriesService: EnquiriesService) {
        super(enquiriesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_enquiries_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'email', header: 'Email' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'location', header: 'Location' }, 
			 {field: 'company', header: 'Company Name' }, 
			 {field: 'role', header: 'Role' }, 
			 {field: 'industrieId', header: 'Select Industrie' }, 
			 {field: 'industrieName', header: 'Select Industrie' }, 
			 {field: 'otherIndusrtri', header: 'other Industrie' }, 
			 {field: 'productId', header: 'Select Product' }, 
			 {field: 'productName', header: 'Select Product' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'enquiryType', header: 'EnquiryType' }, 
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

        this.currentRoute = 'enquiries';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? EnquiriesViewDialogComponent : EnquiriesEditDialogComponent;
        return EnquiriesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Enquiry, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Enquiry';
                break;
            case 'pop_add':
                headerText = 'Add new Enquiry';
                break;
            case 'pop_view':
                headerText = 'View Enquiry';
                break;
        }
        return headerText;
    }
}
