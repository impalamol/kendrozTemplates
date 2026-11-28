import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { BrandFeature } from '../../../../core/model';
import { BrandFeaturesService } from '../brandFeatures.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-brandFeatures-import',
  templateUrl: './brandFeatures-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class BrandFeaturesImportComponent extends ImportComponent<BrandFeature> {
  typeName = 'brandFeature';
  constructor(
    public router: Router,
    public brandFeaturesService: BrandFeaturesService) {
    super(brandFeaturesService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Feature' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'icon', header: 'Icon' }, 
			 {field: 'sortOrder', header: 'Sort Order' }, 
			 {field: 'isActive', header: 'Is Active' }, 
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

    this.currentRoute = 'brandFeatures';
  }
}
