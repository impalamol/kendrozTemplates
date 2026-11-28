import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ProductFaq } from '../../../../core/model';
import { ProductFaqsService } from '../productFaqs.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-productFaqs-import',
  templateUrl: './productFaqs-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class ProductFaqsImportComponent extends ImportComponent<ProductFaq> {
  typeName = 'productFaq';
  constructor(
    public router: Router,
    public productFaqsService: ProductFaqsService) {
    super(productFaqsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Question' }, 
			 {field: 'answer', header: 'Answer' }, 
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

    this.currentRoute = 'productFaqs';
  }
}
