import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { WebTemplate } from '../../../../core/model';
import { WebTemplatesService } from '../webTemplates.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-webTemplates-import',
  templateUrl: './webTemplates-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class WebTemplatesImportComponent extends ImportComponent<WebTemplate> {
  typeName = 'webTemplate';
  constructor(
    public router: Router,
    public webTemplatesService: WebTemplatesService) {
    super(webTemplatesService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'tempDetail', header: 'Description' }, 
			 {field: 'logoImage', header: 'Logo Image' }, 
			 {field: 'faviconImage', header: 'Favicon Image' }, 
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

    this.currentRoute = 'webTemplates';
  }
}
