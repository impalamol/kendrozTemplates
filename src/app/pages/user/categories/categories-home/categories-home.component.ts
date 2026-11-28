import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Category } from '../../../../core/model';
import { CategoriesService } from '../categories.service';
import { CategoriesEditDialogComponent } from '../categories-edit/categories-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { CategoriesViewDialogComponent } from '../categories-view/categories-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { CategoryStore } from '../categories.store';
@Component({
    selector: 'app-categories-home',
    templateUrl: './categories-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class CategoriesHomeComponent extends HomeComponent<Category> {
    typeName = 'category';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(CategoryStore);
    categoriesService = inject(CategoriesService);
    override elementRef = inject(ElementRef);
    categoriesData: Category[] = [];

    constructor() {
        super(inject(CategoriesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.categoriesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'categories';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? CategoriesViewDialogComponent : CategoriesEditDialogComponent;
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
