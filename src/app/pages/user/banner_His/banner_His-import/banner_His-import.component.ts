import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Banner_Hi } from '../../../../core/model';
import { Banner_HisService } from '../banner_His.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-banner_His-import',
  templateUrl: './banner_His-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class Banner_HisImportComponent extends ImportComponent<Banner_Hi> {
  typeName = 'banner_Hi';
  constructor(
    public router: Router,
    public banner_HisService: Banner_HisService) {
    super(banner_HisService);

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

    this.currentRoute = 'banner_His';
  }
}
