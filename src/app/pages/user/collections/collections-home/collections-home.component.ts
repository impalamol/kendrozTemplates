import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Collection } from '../../../../core/model';
import { CollectionsService } from '../collections.service';
import { CollectionsEditDialogComponent } from '../collections-edit/collections-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { CollectionsViewDialogComponent } from '../collections-view/collections-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { CollectionStore } from '../collections.store';
@Component({
    selector: 'app-collections-home',
    templateUrl: './collections-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class CollectionsHomeComponent extends HomeComponent<Collection> {
    typeName = 'collection';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(CollectionStore);
    collectionsService = inject(CollectionsService);
    override elementRef = inject(ElementRef);
    collectionsData: Collection[] = [];

    constructor() {
        super(inject(CollectionsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.collectionsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'collections';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? CollectionsViewDialogComponent : CollectionsEditDialogComponent;
    }

    getDialogHeaderText(item: Collection, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Collection';
                break;
            case 'pop_add':
                headerText = 'Add new Collection';
                break;
            case 'pop_view':
                headerText = 'View Collection';
                break;
        }
        return headerText;
    }

}
