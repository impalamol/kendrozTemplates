import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { BlogTest } from '../../../../core/model';
import { BlogTestsService } from '../blogTests.service';
import { BlogTestStore } from '../blogTests.store';
import { BlogTestsEditDialogComponent } from '../blogTests-edit/blogTests-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { BlogTestsViewDialogComponent } from '../blogTests-view/blogTests-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-blogTests-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './blogTests-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class BlogTestsListComponent extends ListComponent<BlogTest> {
    typeName = 'blogTest';
    readonly store = inject(BlogTestStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public blogTestsService: BlogTestsService) {
        super(blogTestsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_blogTests_list';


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
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'blogTests';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BlogTestsViewDialogComponent : BlogTestsEditDialogComponent;
        return BlogTestsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: BlogTest, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit BlogTest';
                break;
            case 'pop_add':
                headerText = 'Add new BlogTest';
                break;
            case 'pop_view':
                headerText = 'View BlogTest';
                break;
        }
        return headerText;
    }
}
