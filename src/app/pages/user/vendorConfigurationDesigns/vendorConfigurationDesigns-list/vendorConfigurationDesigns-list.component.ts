import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { VendorConfigurationDesign } from '../../../../core/model';
import { VendorConfigurationDesignsService } from '../vendorConfigurationDesigns.service';
import { VendorConfigurationDesignStore } from '../vendorConfigurationDesigns.store';
import { VendorConfigurationDesignsEditDialogComponent } from '../vendorConfigurationDesigns-edit/vendorConfigurationDesigns-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { VendorConfigurationDesignsViewDialogComponent } from '../vendorConfigurationDesigns-view/vendorConfigurationDesigns-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-vendorConfigurationDesigns-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './vendorConfigurationDesigns-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class VendorConfigurationDesignsListComponent extends ListComponent<VendorConfigurationDesign> {
    typeName = 'vendorConfigurationDesign';
    readonly store = inject(VendorConfigurationDesignStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public vendorConfigurationDesignsService: VendorConfigurationDesignsService) {
        super(vendorConfigurationDesignsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_vendorConfigurationDesigns_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'tempDetail', header: 'Description' }, 
			 {field: 'logoImage', header: 'Logo Image' }, 
			 {field: 'faviconImage', header: 'Favicon Image' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'status', header: 'Status' }, 
			 {field: 'sellerState', header: 'SellerState' }, 
			 {field: 'allowCodPayment', header: 'AllowCodPayment' }, 
			 {field: 'paymentDetail', header: 'PaymentDetail' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'vendorConfigurationDesigns';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? VendorConfigurationDesignsViewDialogComponent : VendorConfigurationDesignsEditDialogComponent;
        return VendorConfigurationDesignsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: VendorConfigurationDesign, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit VendorConfigurationDesign';
                break;
            case 'pop_add':
                headerText = 'Add new VendorConfigurationDesign';
                break;
            case 'pop_view':
                headerText = 'View VendorConfigurationDesign';
                break;
        }
        return headerText;
    }
}
