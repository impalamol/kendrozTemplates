import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { BuyOrder } from '../../../../core/model';
import { BuyOrdersService } from '../buyOrders.service';
import { BuyOrderStore } from '../buyOrders.store';
import { BuyOrdersEditDialogComponent } from '../buyOrders-edit/buyOrders-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { BuyOrdersViewDialogComponent } from '../buyOrders-view/buyOrders-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-buyOrders-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './buyOrders-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class BuyOrdersListComponent extends ListComponent<BuyOrder> {
    typeName = 'buyOrder';
    readonly store = inject(BuyOrderStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public buyOrdersService: BuyOrdersService) {
        super(buyOrdersService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_buyOrders_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'orderId', header: 'Order Id' }, 
			 {field: 'orderStatus', header: 'Order Status' }, 
			 {field: 'appUserId', header: 'App User Id' }, 
			 {field: 'billingName', header: 'Billing Name' }, 
			 {field: 'billingEmailId', header: 'Billing Email Id' }, 
			 {field: 'billingMobile', header: 'Billing Mobile' }, 
			 {field: 'billingCountry', header: 'Billing Country' }, 
			 {field: 'billingAddressLine1', header: 'Billing Address' }, 
			 {field: 'billingAddressLine2', header: 'Billing Address Line 2' }, 
			 {field: 'billingCity', header: 'Billing City' }, 
			 {field: 'billingState', header: 'Billing State' }, 
			 {field: 'billingPinCode', header: 'Billing Pincode' }, 
			 {field: 'paymentMethod', header: 'Payment Method' }, 
			 {field: 'transactionId', header: 'Transaction Id' }, 
			 {field: 'shippingName', header: 'Shipping Name' }, 
			 {field: 'shippingMobile', header: 'Shipping Mobile' }, 
			 {field: 'shippingCountry', header: 'Shipping Country' }, 
			 {field: 'shippingAddressLine1', header: 'Shipping Address' }, 
			 {field: 'shippingAddressLine2', header: 'Shipping Address Line 2' }, 
			 {field: 'shippingCity', header: 'Shipping City' }, 
			 {field: 'shippingState', header: 'Shipping State' }, 
			 {field: 'shippingPinCode', header: 'Shipping Pincode' }, 
			 {field: 'customerProvideNote', header: 'Customer ProvideNote' }, 
			 {field: 'subTotalAmount', header: 'Items SubTotal' }, 
			 {field: 'couponAmount', header: 'Coupon Amount' }, 
			 {field: 'shippingAmount', header: 'Shipping Amount' }, 
			 {field: 'totalGstAmount', header: 'GST' }, 
			 {field: 'orderTotalAmt', header: 'Order Total Amt' }, 
			 {field: 'couponId', header: 'Coupon Id' }, 
			 {field: 'couponCode', header: 'Coupon Code' }, 
			 {field: 'refundNotes', header: 'Refund Notes' }, 
			 {field: 'refundAmount', header: 'Refund Amount' }, 
			 {field: 'refundStatus', header: 'Refund Status' }, 
			 {field: 'shippingDiscountAmount', header: 'Shipping Discount Amount' }, 
			 {field: 'paymentId', header: 'PaymentId' }, 
			 {field: 'paymentSignature', header: 'PaymentSignature' }, 
			 {field: 'paymentStatus', header: 'PaymentStatus' }, 
			 {field: 'igst', header: 'Igst' }, 
			 {field: 'sgst', header: 'Sgst' }, 
			 {field: 'cgst', header: 'Sgst' }, 
			 {field: 'reamrk', header: 'Remark' }, 
			 {field: 'deliveredDate', header: 'DeliveredDate' }, 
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

        this.currentRoute = 'buyOrders';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BuyOrdersViewDialogComponent : BuyOrdersEditDialogComponent;
        return BuyOrdersViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: BuyOrder, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit BuyOrder';
                break;
            case 'pop_add':
                headerText = 'Add new BuyOrder';
                break;
            case 'pop_view':
                headerText = 'View BuyOrder';
                break;
        }
        return headerText;
    }
}
