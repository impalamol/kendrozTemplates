import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Blog } from '../../../../core/model';
import { BlogsService } from '../blogs.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-blogs-import',
  templateUrl: './blogs-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class BlogsImportComponent extends ImportComponent<Blog> {
  typeName = 'blog';
  constructor(
    public router: Router,
    public blogsService: BlogsService) {
    super(blogsService);

    this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'image', header: 'Image' }, 
			 {field: 'blogDate', header: 'BlogDate' }, 
			 {field: 'isActive', header: 'Is Active' }, 
			 {field: 'shortDescription', header: 'Short Description' }, 
			 {field: 'longDescription', header: 'Long Description' }, 
			 {field: 'blogCategoryId', header: 'Blog Category' }, 
			 {field: 'blogCategoryName', header: 'Blog Category' }, 
			 {field: 'tags', header: 'Tags' }, 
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

    this.currentRoute = 'blogs';
  }
}
