import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LimitedTimeSale } from '../../../../core/model';
import { LimitedTimeSalesService } from '../limitedTimeSales.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-limitedTimeSales-import',
  templateUrl: './limitedTimeSales-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class LimitedTimeSalesImportComponent extends ImportComponent<LimitedTimeSale> {
  typeName = 'limitedTimeSale';
  constructor(
    public router: Router,
    public limitedTimeSalesService: LimitedTimeSalesService) {
    super(limitedTimeSalesService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'startDate', header: 'StartDate' }, 
			 {field: 'endDate', header: 'EndDate' }, 
			 {field: 'sku', header: 'Sku' }, 
			 {field: 'regularPrice', header: 'Regular Price' }, 
			 {field: 'salePrice', header: 'Sale Price' }, 
			 {field: 'upToDiscount', header: 'UpToDiscount' }, 
			 {field: 'minQty', header: 'Minimum Qty' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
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

    this.currentRoute = 'limitedTimeSales';
  }
}
