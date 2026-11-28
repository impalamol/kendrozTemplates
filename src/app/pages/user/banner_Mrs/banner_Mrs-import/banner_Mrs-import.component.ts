import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Banner_Mr } from '../../../../core/model';
import { Banner_MrsService } from '../banner_Mrs.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-banner_Mrs-import',
  templateUrl: './banner_Mrs-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class Banner_MrsImportComponent extends ImportComponent<Banner_Mr> {
  typeName = 'banner_Mr';
  constructor(
    public router: Router,
    public banner_MrsService: Banner_MrsService) {
    super(banner_MrsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'subTitle', header: 'SubTitle' }, 
			 {field: 'shortDescription', header: 'ShortDescription' }, 
			 {field: 'isActive', header: 'Is Active' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'url', header: 'Url' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'buttonText', header: 'ButtonText' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

    this.currentRoute = 'banner_Mrs';
  }
}
