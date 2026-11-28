import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ProductReview } from '../../../../core/model';
import { ProductReviewsService } from '../productReviews.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-productReviews-import',
  templateUrl: './productReviews-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class ProductReviewsImportComponent extends ImportComponent<ProductReview> {
  typeName = 'productReview';
  constructor(
    public router: Router,
    public productReviewsService: ProductReviewsService) {
    super(productReviewsService);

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
}
