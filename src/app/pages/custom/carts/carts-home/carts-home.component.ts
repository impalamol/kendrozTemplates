import { Component, ElementRef,inject, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { Cart } from '../../../../core/model';
import { CartsService } from '../carts.service';
import { CartsEditDialogComponent } from '../carts-edit/carts-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { CartsViewDialogComponent } from '../carts-view/carts-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { CartStore } from '../carts.store';
@Component({
    selector: 'app-carts-home',
    templateUrl: './carts-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})

export class CartsHomeComponent extends HomeComponent<Cart> {
    typeName = 'cart';
    htmlHeaderData: any = {};
    readonly store = inject(CartStore);
    constructor(public override dialogService: DialogService,
        public router: Router, public override confirmationService: ConfirmationService,
        public cartsService: CartsService, public override helperService: HelperService, public override elementRef: ElementRef) {
        super(cartsService, elementRef);
        this.setStore(this.store);
        this.currentRoute = 'carts';
    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? CartsViewDialogComponent : CartsEditDialogComponent;
        return CartsViewDialogComponent;
    }

    getDialogHeaderText(item: Cart, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppCart';
                break;
            case 'pop_add':
                headerText = 'Add new AppCart';
                break;
            case 'pop_view':
                headerText = 'View AppCart';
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

