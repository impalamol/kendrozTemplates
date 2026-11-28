import { Component, effect, ElementRef, inject } from '@angular/core';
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
    standalone: true,
    imports: [SharedModule]
})

export class CartsHomeComponent extends HomeComponent<Cart> {
    typeName = 'cart';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(CartStore);
    cartsService = inject(CartsService);
    override elementRef = inject(ElementRef);
    cartsData: Cart[] = [];

    constructor() {
        super(inject(CartsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.cartsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'carts';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? CartsViewDialogComponent : CartsEditDialogComponent;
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
