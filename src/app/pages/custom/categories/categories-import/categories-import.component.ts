import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Category } from '../../../../core/model';
import { CategoriesService } from '../categories.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-categories-import',
  templateUrl: './categories-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class CategoriesImportComponent extends ImportComponent<Category> {
  typeName = 'category';
  constructor(
    public router: Router,
    public categoriesService: CategoriesService) {
    super(categoriesService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'icon', header: 'Icon Attachment' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'categoryId', header: 'Parent Category' }, 
			 {field: 'categoryName', header: 'Parent Category' }, 
			 {field: 'isParent', header: 'Is Parent' }, 
			 {field: 'isActive', header: 'IsActive' }, 
			 {field: 'isShowHome', header: 'Is Display In Home Page' }, 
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

    this.currentRoute = 'categories';
  }
}
