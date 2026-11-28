import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Cart } from '../../../../core/model';
import { CartsService } from '../carts.service';
import { CartStore } from '../carts.store';
import { CartsEditDialogComponent } from '../carts-edit/carts-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { CartsViewDialogComponent } from '../carts-view/carts-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-carts-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './carts-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class CartsListComponent extends ListComponent<Cart> {
    typeName = 'cart';
    readonly store = inject(CartStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public cartsService: CartsService) {
        super(cartsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_carts_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Item Name ' }, 
			 {field: 'productId', header: 'ProductId' }, 
			 {field: 'qty', header: 'Quantity' }, 
			 {field: 'regularPrice', header: 'Regular Price' }, 
			 {field: 'salePrice', header: 'Sale Price' }, 
			 {field: 'couponDiscount', header: 'Coupon Discount' }, 
			 {field: 'igst', header: 'Igst' }, 
			 {field: 'sgst', header: 'Sgst' }, 
			 {field: 'cgst', header: 'Cgst' }, 
			 {field: 'totalGst', header: 'Total Gst' }, 
			 {field: 'totalAmount', header: 'Total Amount' }, 
			 {field: 'appUserId', header: 'App User Id' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'minQty', header: 'Minimum Qty' }, 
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

        this.currentRoute = 'carts';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? CartsViewDialogComponent : CartsEditDialogComponent;
        return CartsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Cart, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Cart';
                break;
            case 'pop_add':
                headerText = 'Add new Cart';
                break;
            case 'pop_view':
                headerText = 'View Cart';
                break;
        }
        return headerText;
    }
}
