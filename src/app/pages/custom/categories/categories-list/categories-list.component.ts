import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Category } from '../../../../core/model';
import { CategoriesService } from '../categories.service';
import { CategoryStore } from '../categories.store';
import { CategoriesEditDialogComponent } from '../categories-edit/categories-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { PageBreadcrumbComponent } from '../../../../components/page-breadcrumb/page-breadcrumb.component';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { CategoriesViewDialogComponent } from '../categories-view/categories-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';
import { VariantStore } from '../../../../variant.store';
import { CardGridComponent, CardGridItem } from '../../../../components/card-grid/card-grid.component';

@Component({
    selector: 'app-categories-list',
    standalone: true,
    imports: [SharedModule, PageBreadcrumbComponent, CardGridComponent],
    templateUrl: './categories-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class CategoriesListComponent extends ListComponent<Category> {
    typeName = 'category';
    readonly store = inject(CategoryStore);
    // Category card look (variant-config.json "categoryPage.categoryList")
    readonly variantStore = inject(VariantStore);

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

    /** "Home / Categories", matching the product list page's breadcrumb bar. */
    get breadcrumbLinks() {
        return [{ label: this.translate.instant('categories.list.breadcrumbCategories') }];
    }

    /** Categories shown to shoppers: active ones, A-Z. */
    get activeCategories(): Category[] {
        return (this.filteredRows || [])
            .filter((c) => c.isActive !== false)
            .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }

    productLink(category: Category): any[] {
        return ['/product/category', category.slug || category.id];
    }

    get categoryCardItems(): CardGridItem[] {
        return this.activeCategories.map((category) => ({ image: category.icon, name: category.name, link: this.productLink(category) }));
    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? CategoriesViewDialogComponent : CategoriesEditDialogComponent;
        return CategoriesViewDialogComponent;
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
