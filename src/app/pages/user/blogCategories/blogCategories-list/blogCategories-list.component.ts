import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { BlogCategory } from '../../../../core/model';
import { BlogCategoriesService } from '../blogCategories.service';
import { BlogCategoryStore } from '../blogCategories.store';
import { BlogCategoriesEditDialogComponent } from '../blogCategories-edit/blogCategories-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { BlogCategoriesViewDialogComponent } from '../blogCategories-view/blogCategories-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-blogCategories-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './blogCategories-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class BlogCategoriesListComponent extends ListComponent<BlogCategory> {
    typeName = 'blogCategory';
    readonly store = inject(BlogCategoryStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public blogCategoriesService: BlogCategoriesService) {
        super(blogCategoriesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_blogCategories_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'slug', header: 'Slug' }, 
			 {field: 'icon', header: 'Icon Attachment' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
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

        this.currentRoute = 'blogCategories';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BlogCategoriesViewDialogComponent : BlogCategoriesEditDialogComponent;
        return BlogCategoriesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: BlogCategory, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit BlogCategory';
                break;
            case 'pop_add':
                headerText = 'Add new BlogCategory';
                break;
            case 'pop_view':
                headerText = 'View BlogCategory';
                break;
        }
        return headerText;
    }
}
