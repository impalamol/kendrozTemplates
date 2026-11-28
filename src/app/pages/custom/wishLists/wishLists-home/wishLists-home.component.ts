import { Component, ElementRef, inject, HostListener } from '@angular/core';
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
    htmlHeaderData: any = {};
    readonly store = inject(WishListStore);
    constructor(public override dialogService: DialogService,
        public router: Router, public override confirmationService: ConfirmationService,
        public wishListsService: WishListsService, public override helperService: HelperService, public override elementRef: ElementRef) {
        super(wishListsService, elementRef);
        this.setStore(this.store);
        this.currentRoute = 'wishLists';
    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? WishListsViewDialogComponent : WishListsEditDialogComponent;
        return WishListsViewDialogComponent;
    }

    getDialogHeaderText(item: WishList, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppWishList';
                break;
            case 'pop_add':
                headerText = 'Add new AppWishList';
                break;
            case 'pop_view':
                headerText = 'View AppWishList';
                break;
        }
        return headerText;
    }

    override  prepareDynamicHtmlData() {
        this.htmlHeaderData = {
            total: this.listHomeCommonData.summaryData[0].total,
            avgNo: this.listHomeCommonData.summaryData[0].avgNo,
            maxNo: this.listHomeCommonData.summaryData[0].maxNo,
            minNo: this.listHomeCommonData.summaryData[0].minNo,
        }
        console.log('this.listHomeCommonData', this.listHomeCommonData);
    }

}

