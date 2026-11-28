import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../../../../core/model';
import { ProductsService } from '../products.service';
import { ProductsEditDialogComponent } from '../products-edit/products-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ProductsViewDialogComponent } from '../products-view/products-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ProductStore } from '../products.store';
@Component({
    selector: 'app-products-home',
    templateUrl: './products-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class ProductsHomeComponent extends HomeComponent<Product> {
    typeName = 'product';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(ProductStore);
    productsService = inject(ProductsService);
    override elementRef = inject(ElementRef);
    productsData: Product[] = [];

    constructor() {
        super(inject(ProductsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.productsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'products';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? ProductsViewDialogComponent : ProductsEditDialogComponent;
    }

    getDialogHeaderText(item: Product, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Product';
                break;
            case 'pop_add':
                headerText = 'Add new Product';
                break;
            case 'pop_view':
                headerText = 'View Product';
                break;
        }
        return headerText;
    }

}
