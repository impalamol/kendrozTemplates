import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { EnumDetail } from '../../../../core/model';
import { EnumDetailsService } from '../enumDetails.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-enumDetails-import',
  templateUrl: './enumDetails-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class EnumDetailsImportComponent extends ImportComponent<EnumDetail> {
  typeName = 'enumDetail';
  constructor(
    public router: Router,
    public enumDetailsService: EnumDetailsService) {
    super(enumDetailsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'uniqueName', header: 'Unique Name' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'value', header: 'Value' }, 
			 {field: 'section', header: 'Section' }, 
			 {field: 'isActive', header: 'Is Active' }, 
			 {field: 'orderNo', header: 'Order No' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

    this.currentRoute = 'enumDetails';
  }
}
