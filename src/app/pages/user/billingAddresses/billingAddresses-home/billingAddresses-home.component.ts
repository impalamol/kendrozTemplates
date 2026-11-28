import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BillingAddress } from '../../../../core/model';
import { BillingAddressesService } from '../billingAddresses.service';
import { BillingAddressesEditDialogComponent } from '../billingAddresses-edit/billingAddresses-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { BillingAddressesViewDialogComponent } from '../billingAddresses-view/billingAddresses-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { BillingAddressStore } from '../billingAddresses.store';
@Component({
    selector: 'app-billingAddresses-home',
    templateUrl: './billingAddresses-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class BillingAddressesHomeComponent extends HomeComponent<BillingAddress> {
    typeName = 'billingAddress';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(BillingAddressStore);
    billingAddressesService = inject(BillingAddressesService);
    override elementRef = inject(ElementRef);
    billingAddressesData: BillingAddress[] = [];

    constructor() {
        super(inject(BillingAddressesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.billingAddressesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'billingAddresses';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? BillingAddressesViewDialogComponent : BillingAddressesEditDialogComponent;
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
