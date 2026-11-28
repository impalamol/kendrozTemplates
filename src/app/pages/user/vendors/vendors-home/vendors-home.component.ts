import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Vendor } from '../../../../core/model';
import { VendorsService } from '../vendors.service';
import { VendorsEditDialogComponent } from '../vendors-edit/vendors-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { VendorsViewDialogComponent } from '../vendors-view/vendors-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { VendorStore } from '../vendors.store';
@Component({
    selector: 'app-vendors-home',
    templateUrl: './vendors-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class VendorsHomeComponent extends HomeComponent<Vendor> {
    typeName = 'vendor';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(VendorStore);
    vendorsService = inject(VendorsService);
    override elementRef = inject(ElementRef);
    vendorsData: Vendor[] = [];

    constructor() {
        super(inject(VendorsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.vendorsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'vendors';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? VendorsViewDialogComponent : VendorsEditDialogComponent;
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
