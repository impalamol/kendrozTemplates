import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { VendorConfiguration } from '../../../../core/model';
import { VendorConfigurationsService } from '../vendorConfigurations.service';
import { VendorConfigurationStore } from '../vendorConfigurations.store';
import { VendorConfigurationsEditDialogComponent } from '../vendorConfigurations-edit/vendorConfigurations-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { VendorConfigurationsViewDialogComponent } from '../vendorConfigurations-view/vendorConfigurations-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-vendorConfigurations-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './vendorConfigurations-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class VendorConfigurationsListComponent extends ListComponent<VendorConfiguration> {
    typeName = 'vendorConfiguration';
    readonly store = inject(VendorConfigurationStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public vendorConfigurationsService: VendorConfigurationsService) {
        super(vendorConfigurationsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_vendorConfigurations_list';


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

        this.currentRoute = 'vendorConfigurations';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? VendorConfigurationsViewDialogComponent : VendorConfigurationsEditDialogComponent;
        return VendorConfigurationsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: VendorConfiguration, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit VendorConfiguration';
                break;
            case 'pop_add':
                headerText = 'Add new VendorConfiguration';
                break;
            case 'pop_view':
                headerText = 'View VendorConfiguration';
                break;
        }
        return headerText;
    }
}
