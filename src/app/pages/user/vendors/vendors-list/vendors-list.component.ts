import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Vendor } from '../../../../core/model';
import { VendorsService } from '../vendors.service';
import { VendorStore } from '../vendors.store';
import { VendorsEditDialogComponent } from '../vendors-edit/vendors-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { VendorsViewDialogComponent } from '../vendors-view/vendors-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-vendors-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './vendors-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class VendorsListComponent extends ListComponent<Vendor> {
    typeName = 'vendor';
    readonly store = inject(VendorStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public vendorsService: VendorsService) {
        super(vendorsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_vendors_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Vendor Name' }, 
			 {field: 'vendorCode', header: 'Vendor Code' }, 
			 {field: 'businessType', header: 'Business Type' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'domain', header: 'Domain' }, 
			 {field: 'email', header: 'Email' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'addressLine', header: 'Address Line' }, 
			 {field: 'city', header: 'City' }, 
			 {field: 'state', header: 'State' }, 
			 {field: 'country', header: 'Country' }, 
			 {field: 'pincode', header: 'Pincode' }, 
			 {field: 'gstNumber', header: 'Gst Number' }, 
			 {field: 'commissionPercent', header: 'Commission Percent' }, 
			 {field: 'subscriptionPlan', header: 'Subscription Plan' }, 
			 {field: 'subscriptionExpiryDate', header: 'Subscription ExpiryDate' }, 
			 {field: 'isApproved', header: 'IsApproved' }, 
			 {field: 'isActive', header: 'IsActive' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'password', header: 'Password Hash' }, 
			 {field: 'photo', header: 'Photo' }, 
			 {field: 'roleId', header: 'Role' }, 
			 {field: 'roleName', header: 'Role' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'vendors';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? VendorsViewDialogComponent : VendorsEditDialogComponent;
        return VendorsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Vendor, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Vendor';
                break;
            case 'pop_add':
                headerText = 'Add new Vendor';
                break;
            case 'pop_view':
                headerText = 'View Vendor';
                break;
        }
        return headerText;
    }
}
