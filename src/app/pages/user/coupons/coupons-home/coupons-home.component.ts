import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Coupon } from '../../../../core/model';
import { CouponsService } from '../coupons.service';
import { CouponsEditDialogComponent } from '../coupons-edit/coupons-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { CouponsViewDialogComponent } from '../coupons-view/coupons-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { CouponStore } from '../coupons.store';
@Component({
    selector: 'app-coupons-home',
    templateUrl: './coupons-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class CouponsHomeComponent extends HomeComponent<Coupon> {
    typeName = 'coupon';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(CouponStore);
    couponsService = inject(CouponsService);
    override elementRef = inject(ElementRef);
    couponsData: Coupon[] = [];

    constructor() {
        super(inject(CouponsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.couponsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'coupons';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? CouponsViewDialogComponent : CouponsEditDialogComponent;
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
