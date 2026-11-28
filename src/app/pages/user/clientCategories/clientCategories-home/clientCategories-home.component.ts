import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ClientCategory } from '../../../../core/model';
import { ClientCategoriesService } from '../clientCategories.service';
import { ClientCategoriesEditDialogComponent } from '../clientCategories-edit/clientCategories-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ClientCategoriesViewDialogComponent } from '../clientCategories-view/clientCategories-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ClientCategoryStore } from '../clientCategories.store';
@Component({
    selector: 'app-clientCategories-home',
    templateUrl: './clientCategories-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class ClientCategoriesHomeComponent extends HomeComponent<ClientCategory> {
    typeName = 'clientCategory';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(ClientCategoryStore);
    clientCategoriesService = inject(ClientCategoriesService);
    override elementRef = inject(ElementRef);
    clientCategoriesData: ClientCategory[] = [];

    constructor() {
        super(inject(ClientCategoriesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.clientCategoriesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'clientCategories';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? ClientCategoriesViewDialogComponent : ClientCategoriesEditDialogComponent;
    }

    getDialogHeaderText(item: ClientCategory, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit ClientCategory';
                break;
            case 'pop_add':
                headerText = 'Add new ClientCategory';
                break;
            case 'pop_view':
                headerText = 'View ClientCategory';
                break;
        }
        return headerText;
    }

}
