import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Category } from '../../../../core/model';
import { CategoriesService } from '../categories.service';
import { CategoryStore } from '../categories.store';
import { CategoriesEditDialogComponent } from '../categories-edit/categories-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { CategoriesViewDialogComponent } from '../categories-view/categories-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-categories-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './categories-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class CategoriesListComponent extends ListComponent<Category> {
    typeName = 'category';
    readonly store = inject(CategoryStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public categoriesService: CategoriesService) {
        super(categoriesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_categories_list';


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

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? CategoriesViewDialogComponent : CategoriesEditDialogComponent;
        return CategoriesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Category, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Category';
                break;
            case 'pop_add':
                headerText = 'Add new Category';
                break;
            case 'pop_view':
                headerText = 'View Category';
                break;
        }
        return headerText;
    }
}
