import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { RoleDetail } from '../../../../core/model';
import { RoleDetailsService } from '../roleDetails.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-roleDetails-import',
  templateUrl: './roleDetails-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class RoleDetailsImportComponent extends ImportComponent<RoleDetail> {
  typeName = 'roleDetail';
  constructor(
    public router: Router,
    public roleDetailsService: RoleDetailsService) {
    super(roleDetailsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'roleId', header: 'RoleId' }, 
			 {field: 'action', header: 'Action' }, 
			 {field: 'actionName', header: 'Action' }, 
			 {field: 'hideColumn', header: 'HideColumn' }, 
			 {field: 'hideColumnName', header: 'HideColumn' }, 
			 {field: 'status', header: 'Status' }, 
			 {field: 'statusName', header: 'Status' }, 
			 {field: 'dbStatus', header: 'DbStatus' }, 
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

    this.currentRoute = 'roleDetails';
  }
}
