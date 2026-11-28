import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Faq } from '../../../../core/model';
import { FaqsService } from '../faqs.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-faqs-import',
  templateUrl: './faqs-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class FaqsImportComponent extends ImportComponent<Faq> {
  typeName = 'faq';
  constructor(
    public router: Router,
    public faqsService: FaqsService) {
    super(faqsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Question' }, 
			 {field: 'answer', header: 'Answer' }, 
			 {field: 'faqType', header: 'FaqType' }, 
			 {field: 'sortOrder', header: 'Sort Order' }, 
			 {field: 'isActive', header: 'Is Active' }, 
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

    this.currentRoute = 'faqs';
  }
}
