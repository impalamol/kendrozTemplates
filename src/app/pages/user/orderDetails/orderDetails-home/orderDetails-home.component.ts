import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OrderDetail } from '../../../../core/model';
import { OrderDetailsService } from '../orderDetails.service';
import { OrderDetailsEditDialogComponent } from '../orderDetails-edit/orderDetails-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { OrderDetailsViewDialogComponent } from '../orderDetails-view/orderDetails-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { OrderDetailStore } from '../orderDetails.store';
@Component({
    selector: 'app-orderDetails-home',
    templateUrl: './orderDetails-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class OrderDetailsHomeComponent extends HomeComponent<OrderDetail> {
    typeName = 'orderDetail';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(OrderDetailStore);
    orderDetailsService = inject(OrderDetailsService);
    override elementRef = inject(ElementRef);
    orderDetailsData: OrderDetail[] = [];

    constructor() {
        super(inject(OrderDetailsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.orderDetailsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'orderDetails';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? OrderDetailsViewDialogComponent : OrderDetailsEditDialogComponent;
    }

    getDialogHeaderText(item: OrderDetail, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit OrderDetail';
                break;
            case 'pop_add':
                headerText = 'Add new OrderDetail';
                break;
            case 'pop_view':
                headerText = 'View OrderDetail';
                break;
        }
        return headerText;
    }

}
