import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Configuration } from '../../../../core/model';
import { ConfigurationsService } from '../configurations.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-configurations-import',
  templateUrl: './configurations-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class ConfigurationsImportComponent extends ImportComponent<Configuration> {
  typeName = 'configuration';
  constructor(
    public router: Router,
    public configurationsService: ConfigurationsService) {
    super(configurationsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'value', header: 'Value' }, 
			 {field: 'value2', header: 'Additional Info' }, 
			 {field: 'value3', header: 'Additional Info 2' }, 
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

    this.currentRoute = 'configurations';
  }
}
