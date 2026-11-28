import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Blog } from '../../../../core/model';
import { BlogsService } from '../blogs.service';
import { BlogStore } from '../blogs.store';
import { BlogsEditDialogComponent } from '../blogs-edit/blogs-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { BlogsViewDialogComponent } from '../blogs-view/blogs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-blogs-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './blogs-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class BlogsListComponent extends ListComponent<Blog> {
    typeName = 'blog';
    readonly store = inject(BlogStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public blogsService: BlogsService) {
        super(blogsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_blogs_list';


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

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BlogsViewDialogComponent : BlogsEditDialogComponent;
        return BlogsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Blog, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Blog';
                break;
            case 'pop_add':
                headerText = 'Add new Blog';
                break;
            case 'pop_view':
                headerText = 'View Blog';
                break;
        }
        return headerText;
    }
}
