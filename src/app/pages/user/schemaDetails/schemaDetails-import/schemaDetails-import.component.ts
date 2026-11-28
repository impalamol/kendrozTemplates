import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SchemaDetail } from '../../../../core/model';
import { SchemaDetailsService } from '../schemaDetails.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-schemaDetails-import',
  templateUrl: './schemaDetails-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class SchemaDetailsImportComponent extends ImportComponent<SchemaDetail> {
  typeName = 'schemaDetail';
  constructor(
    public router: Router,
    public schemaDetailsService: SchemaDetailsService) {
    super(schemaDetailsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'title', header: 'Title' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'schemaId', header: 'SchemaID' }, 
			 {field: 'type', header: 'Type' }, 
			 {field: 'imageUrl', header: 'ImageUrl' }, 
			 {field: 'url', header: 'Url' }, 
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

    this.currentRoute = 'schemaDetails';
  }
}
