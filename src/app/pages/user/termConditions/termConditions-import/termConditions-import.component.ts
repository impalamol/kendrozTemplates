import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TermCondition } from '../../../../core/model';
import { TermConditionsService } from '../termConditions.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-termConditions-import',
  templateUrl: './termConditions-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class TermConditionsImportComponent extends ImportComponent<TermCondition> {
  typeName = 'termCondition';
  constructor(
    public router: Router,
    public termConditionsService: TermConditionsService) {
    super(termConditionsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'subTitle', header: 'Sub Title' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'image', header: 'Image' }, 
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

    this.currentRoute = 'termConditions';
  }
}
