import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Coupon } from '../../../../core/model';
import { CouponsService } from '../coupons.service';
import { CouponStore } from '../coupons.store';
import { CouponsEditDialogComponent } from '../coupons-edit/coupons-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { CouponsViewDialogComponent } from '../coupons-view/coupons-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-coupons-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './coupons-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class CouponsListComponent extends ListComponent<Coupon> {
    typeName = 'coupon';
    readonly store = inject(CouponStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public couponsService: CouponsService) {
        super(couponsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_coupons_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'couponCode', header: 'Coupon Code' }, 
			 {field: 'discountType', header: 'Discount Type' }, 
			 {field: 'discount', header: 'Discount' }, 
			 {field: 'minBill', header: 'Minimum Bill' }, 
			 {field: 'maxDiscount', header: 'Discount Max Amt' }, 
			 {field: 'validFrom', header: 'Valid From Date' }, 
			 {field: 'validTill', header: 'Valid To Date' }, 
			 {field: 'usageLimit', header: 'Usage Limit' }, 
			 {field: 'isActive', header: 'Is Active' }, 
			 {field: 'productIds', header: 'Related Products' },
			 {field: 'productName', header: 'Related Product' }, 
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

        this.currentRoute = 'coupons';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? CouponsViewDialogComponent : CouponsEditDialogComponent;
        return CouponsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Coupon, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Coupon';
                break;
            case 'pop_add':
                headerText = 'Add new Coupon';
                break;
            case 'pop_view':
                headerText = 'View Coupon';
                break;
        }
        return headerText;
    }
}
