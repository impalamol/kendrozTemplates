import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Banner } from '../../../../core/model';
import { BannersService } from '../banners.service';
import { BannersEditDialogComponent } from '../banners-edit/banners-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { BannersViewDialogComponent } from '../banners-view/banners-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { BannerStore } from '../banners.store';
@Component({
    selector: 'app-banners-home',
    templateUrl: './banners-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class BannersHomeComponent extends HomeComponent<Banner> {
    typeName = 'banner';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(BannerStore);
    bannersService = inject(BannersService);
    override elementRef = inject(ElementRef);
    bannersData: Banner[] = [];

    constructor() {
        super(inject(BannersService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.bannersData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'banners';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? BannersViewDialogComponent : BannersEditDialogComponent;
    }

    getDialogHeaderText(item: Banner, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Banner';
                break;
            case 'pop_add':
                headerText = 'Add new Banner';
                break;
            case 'pop_view':
                headerText = 'View Banner';
                break;
        }
        return headerText;
    }

}
