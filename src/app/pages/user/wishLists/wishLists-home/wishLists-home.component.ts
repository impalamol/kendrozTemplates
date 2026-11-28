import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { WishList } from '../../../../core/model';
import { WishListsService } from '../wishLists.service';
import { WishListsEditDialogComponent } from '../wishLists-edit/wishLists-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { WishListsViewDialogComponent } from '../wishLists-view/wishLists-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { WishListStore } from '../wishLists.store';
@Component({
    selector: 'app-wishLists-home',
    templateUrl: './wishLists-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class WishListsHomeComponent extends HomeComponent<WishList> {
    typeName = 'wishList';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(WishListStore);
    wishListsService = inject(WishListsService);
    override elementRef = inject(ElementRef);
    wishListsData: WishList[] = [];

    constructor() {
        super(inject(WishListsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.wishListsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'wishLists';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? WishListsViewDialogComponent : WishListsEditDialogComponent;
    }

    getDialogHeaderText(item: WishList, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit WishList';
                break;
            case 'pop_add':
                headerText = 'Add new WishList';
                break;
            case 'pop_view':
                headerText = 'View WishList';
                break;
        }
        return headerText;
    }

}
