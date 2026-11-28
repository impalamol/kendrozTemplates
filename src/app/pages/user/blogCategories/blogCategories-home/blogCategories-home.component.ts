import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BlogCategory } from '../../../../core/model';
import { BlogCategoriesService } from '../blogCategories.service';
import { BlogCategoriesEditDialogComponent } from '../blogCategories-edit/blogCategories-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { BlogCategoriesViewDialogComponent } from '../blogCategories-view/blogCategories-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { BlogCategoryStore } from '../blogCategories.store';
@Component({
    selector: 'app-blogCategories-home',
    templateUrl: './blogCategories-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class BlogCategoriesHomeComponent extends HomeComponent<BlogCategory> {
    typeName = 'blogCategory';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(BlogCategoryStore);
    blogCategoriesService = inject(BlogCategoriesService);
    override elementRef = inject(ElementRef);
    blogCategoriesData: BlogCategory[] = [];

    constructor() {
        super(inject(BlogCategoriesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.blogCategoriesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'blogCategories';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? BlogCategoriesViewDialogComponent : BlogCategoriesEditDialogComponent;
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
