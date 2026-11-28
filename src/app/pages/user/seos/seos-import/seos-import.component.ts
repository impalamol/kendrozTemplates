import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Seo } from '../../../../core/model';
import { SeosService } from '../seos.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-seos-import',
  templateUrl: './seos-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class SeosImportComponent extends ImportComponent<Seo> {
  typeName = 'seo';
  constructor(
    public router: Router,
    public seosService: SeosService) {
    super(seosService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'title', header: 'Title' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'keyWords', header: 'KeyWords' }, 
			 {field: 'imageUrl', header: 'ImageUrl' }, 
			 {field: 'url', header: 'Url' }, 
			 {field: 'mainUrl', header: 'MainUrl' }, 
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

    this.currentRoute = 'seos';
  }
}
