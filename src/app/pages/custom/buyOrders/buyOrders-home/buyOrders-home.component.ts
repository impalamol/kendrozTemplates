import { Component, ElementRef,inject, HostListener } from '@angular/core';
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
    standalone:true,
    imports:[SharedModule]
})

export class BuyOrdersHomeComponent extends HomeComponent<BuyOrder> {
    typeName = 'buyOrder';
    htmlHeaderData: any = {};
    readonly store = inject(BuyOrderStore);
    constructor(public override dialogService: DialogService,
        public router: Router, public override confirmationService: ConfirmationService,
        public buyOrdersService: BuyOrdersService, public override helperService: HelperService, public override elementRef: ElementRef) {
        super(buyOrdersService, elementRef);
        this.setStore(this.store);
        this.currentRoute = 'buyOrders';
    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BuyOrdersViewDialogComponent : BuyOrdersEditDialogComponent;
        return BuyOrdersViewDialogComponent;
    }

    getDialogHeaderText(item: BuyOrder, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppBuyOrder';
                break;
            case 'pop_add':
                headerText = 'Add new AppBuyOrder';
                break;
            case 'pop_view':
                headerText = 'View AppBuyOrder';
                break;
        }
        return headerText;
    }

    override  prepareDynamicHtmlData() {
        this.htmlHeaderData = {
            total: this.listHomeCommonData.summaryData[0].total,
            avgNo: this.listHomeCommonData.summaryData[0].avgNo,
            maxNo: this.listHomeCommonData.summaryData[0].maxNo,
            minNo: this.listHomeCommonData.summaryData[0].minNo,
        }
        console.log('this.listHomeCommonData', this.listHomeCommonData);
    }

}

