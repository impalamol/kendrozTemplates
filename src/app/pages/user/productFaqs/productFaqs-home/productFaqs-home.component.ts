import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ProductFaq } from '../../../../core/model';
import { ProductFaqsService } from '../productFaqs.service';
import { ProductFaqsEditDialogComponent } from '../productFaqs-edit/productFaqs-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ProductFaqsViewDialogComponent } from '../productFaqs-view/productFaqs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ProductFaqStore } from '../productFaqs.store';
@Component({
    selector: 'app-productFaqs-home',
    templateUrl: './productFaqs-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class ProductFaqsHomeComponent extends HomeComponent<ProductFaq> {
    typeName = 'productFaq';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(ProductFaqStore);
    productFaqsService = inject(ProductFaqsService);
    override elementRef = inject(ElementRef);
    productFaqsData: ProductFaq[] = [];

    constructor() {
        super(inject(ProductFaqsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.productFaqsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'productFaqs';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? ProductFaqsViewDialogComponent : ProductFaqsEditDialogComponent;
    }

    getDialogHeaderText(item: ProductFaq, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit ProductFaq';
                break;
            case 'pop_add':
                headerText = 'Add new ProductFaq';
                break;
            case 'pop_view':
                headerText = 'View ProductFaq';
                break;
        }
        return headerText;
    }

}
