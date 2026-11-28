import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../../../../core/model';
import { ProductsService } from '../products.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-products-import',
  templateUrl: './products-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class ProductsImportComponent extends ImportComponent<Product> {
  typeName = 'product';
  constructor(
    public router: Router,
    public productsService: ProductsService) {
    super(productsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'sku', header: 'SKU' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'videos', header: 'Videos' }, 
			 {field: 'size', header: 'Size' }, 
			 {field: 'specifications', header: 'Specifications' }, 
			 {field: 'shippingAmount', header: 'Shipping Amount' }, 
			 {field: 'regularPrice', header: 'Regular Price' }, 
			 {field: 'salePrice', header: 'Sale Price' }, 
			 {field: 'sgst', header: 'SGST' }, 
			 {field: 'igst', header: 'Igst' }, 
			 {field: 'cgst', header: 'CGST' }, 
			 {field: 'popularity', header: 'Popularity' }, 
			 {field: 'rating', header: 'Rating' }, 
			 {field: 'categoryId', header: 'CategoryIds' }, 
			 {field: 'categoryName', header: 'CategoryIds' }, 
			 {field: 'productStatus', header: 'Product Status' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'relatedProduct', header: 'RelatedProduct' }, 
			 {field: 'minQty', header: 'Minimum Qty' }, 
			 {field: 'productFaqId', header: 'ProductFaqIds' }, 
			 {field: 'productFaqName', header: 'ProductFaqIds' }, 
			 {field: 'isActive', header: 'Is Active' }, 
			 {field: 'deliveredData', header: 'Delivered Data' }, 
			 {field: 'totalDeliverProduct', header: 'TotalDeliver Product' }, 
			 {field: 'isParent', header: 'IsParent' }, 
			 {field: 'variableLabel', header: 'Variable Label' }, 
			 {field: 'variableValue', header: 'Variable Value' }, 
			 {field: 'parentSku', header: 'Parent SKU' }, 
			 {field: 'comment', header: 'Comment' }, 
			 {field: 'isLimitedSale', header: 'IsLimitedSale' }, 
			 {field: 'endDate', header: 'EndDate' }, 
			 {field: 'brandId', header: 'Brand' }, 
			 {field: 'brandName', header: 'Brand' }, 
			 {field: 'isShowHome', header: 'Is Display In Home Page' }, 
			 {field: 'collectionId', header: 'Collection' }, 
			 {field: 'collectionName', header: 'Collection' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'delegate_AppUser_Id', header: 'Delegate_AppUser_Id' }, 
			 {field: 'delegate_AppUser_Name', header: 'Delegate_AppUser_Id' }, 
			 {field: 'approver_VendorId', header: 'Approver_VendorId' }, 
			 {field: 'approver_VendorName', header: 'Approver_VendorId' }, 
			 {field: 'approver_SystemId', header: 'Approver_SystemId' }, 
			 {field: 'trackStock', header: 'TrackStock' }, 
			 {field: 'stockQty', header: 'StockQty' }, 
			 {field: 'lowStockThreshold', header: 'LowStockThreshold' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

    this.currentRoute = 'products';
  }
}
