import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BuyOrder } from '../../../../core/model';
import { BuyOrdersService } from '../buyOrders.service';
import { BuyOrdersEditDialogComponent } from '../buyOrders-edit/buyOrders-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { BuyOrdersViewDialogComponent } from '../buyOrders-view/buyOrders-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { BuyOrderStore } from '../buyOrders.store';
@Component({
    selector: 'app-buyOrders-home',
    templateUrl: './buyOrders-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class BuyOrdersHomeComponent extends HomeComponent<BuyOrder> {
    typeName = 'buyOrder';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(BuyOrderStore);
    buyOrdersService = inject(BuyOrdersService);
    override elementRef = inject(ElementRef);
    buyOrdersData: BuyOrder[] = [];

    constructor() {
        super(inject(BuyOrdersService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.buyOrdersData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'buyOrders';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? BuyOrdersViewDialogComponent : BuyOrdersEditDialogComponent;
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
