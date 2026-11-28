import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ProductReview } from '../../../../core/model';
import { ProductReviewsService } from '../productReviews.service';
import { ProductReviewsEditDialogComponent } from '../productReviews-edit/productReviews-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ProductReviewsViewDialogComponent } from '../productReviews-view/productReviews-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ProductReviewStore } from '../productReviews.store';
@Component({
    selector: 'app-productReviews-home',
    templateUrl: './productReviews-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class ProductReviewsHomeComponent extends HomeComponent<ProductReview> {
    typeName = 'productReview';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(ProductReviewStore);
    productReviewsService = inject(ProductReviewsService);
    override elementRef = inject(ElementRef);
    productReviewsData: ProductReview[] = [];

    constructor() {
        super(inject(ProductReviewsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.productReviewsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'productReviews';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? ProductReviewsViewDialogComponent : ProductReviewsEditDialogComponent;
    }

    getDialogHeaderText(item: ProductReview, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit ProductReview';
                break;
            case 'pop_add':
                headerText = 'Add new ProductReview';
                break;
            case 'pop_view':
                headerText = 'View ProductReview';
                break;
        }
        return headerText;
    }

}
