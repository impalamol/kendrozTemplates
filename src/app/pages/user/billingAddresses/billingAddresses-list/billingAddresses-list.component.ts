import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { BillingAddress } from '../../../../core/model';
import { BillingAddressesService } from '../billingAddresses.service';
import { BillingAddressStore } from '../billingAddresses.store';
import { BillingAddressesEditDialogComponent } from '../billingAddresses-edit/billingAddresses-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { BillingAddressesViewDialogComponent } from '../billingAddresses-view/billingAddresses-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-billingAddresses-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './billingAddresses-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class BillingAddressesListComponent extends ListComponent<BillingAddress> {
    typeName = 'billingAddress';
    readonly store = inject(BillingAddressStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public billingAddressesService: BillingAddressesService) {
        super(billingAddressesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_billingAddresses_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'emailId', header: 'Email Id' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'address', header: 'Address' }, 
			 {field: 'addressLine2', header: 'AddressLine2' }, 
			 {field: 'city', header: 'City' }, 
			 {field: 'state', header: 'State' }, 
			 {field: 'district', header: 'District' }, 
			 {field: 'pinCode', header: 'Pin Code' }, 
			 {field: 'isDefaultAddress', header: 'IsDefault Address' }, 
			 {field: 'appUserId', header: 'App User Id' }, 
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

        this.currentRoute = 'billingAddresses';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BillingAddressesViewDialogComponent : BillingAddressesEditDialogComponent;
        return BillingAddressesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: BillingAddress, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit BillingAddress';
                break;
            case 'pop_add':
                headerText = 'Add new BillingAddress';
                break;
            case 'pop_view':
                headerText = 'View BillingAddress';
                break;
        }
        return headerText;
    }
}
