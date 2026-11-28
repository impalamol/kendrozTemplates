import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ProductReview } from '../../../../core/model';
import { ProductReviewsService } from '../productReviews.service';
import { ProductReviewStore } from '../productReviews.store';
import { ProductReviewsEditDialogComponent } from '../productReviews-edit/productReviews-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ProductReviewsViewDialogComponent } from '../productReviews-view/productReviews-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-productReviews-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './productReviews-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class ProductReviewsListComponent extends ListComponent<ProductReview> {
    typeName = 'productReview';
    readonly store = inject(ProductReviewStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public productReviewsService: ProductReviewsService) {
        super(productReviewsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_productReviews_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'productId', header: 'Product' }, 
			 {field: 'appUserId', header: 'App User Id' }, 
			 {field: 'rating', header: 'Rating' }, 
			 {field: 'comment', header: 'Comment' }, 
			 {field: 'isApproved', header: 'Is Approved' }, 
			 {field: 'isReject', header: 'IsReject' }, 
			 {field: 'buyOrderId', header: 'BuyOrderId' }, 
			 {field: 'orderSubId', header: 'OrderSubId' }, 
			 {field: 'image', header: 'Attachment' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'productReviews';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? ProductReviewsViewDialogComponent : ProductReviewsEditDialogComponent;
        return ProductReviewsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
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
