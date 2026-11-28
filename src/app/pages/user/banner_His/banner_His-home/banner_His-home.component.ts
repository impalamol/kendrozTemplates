import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Banner_Hi } from '../../../../core/model';
import { Banner_HisService } from '../banner_His.service';
import { Banner_HisEditDialogComponent } from '../banner_His-edit/banner_His-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { Banner_HisViewDialogComponent } from '../banner_His-view/banner_His-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { Banner_HiStore } from '../banner_His.store';
@Component({
    selector: 'app-banner_His-home',
    templateUrl: './banner_His-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class Banner_HisHomeComponent extends HomeComponent<Banner_Hi> {
    typeName = 'banner_Hi';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(Banner_HiStore);
    banner_HisService = inject(Banner_HisService);
    override elementRef = inject(ElementRef);
    banner_HisData: Banner_Hi[] = [];

    constructor() {
        super(inject(Banner_HisService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.banner_HisData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'banner_His';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? Banner_HisViewDialogComponent : Banner_HisEditDialogComponent;
    }

    getDialogHeaderText(item: Banner_Hi, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Banner_Hi';
                break;
            case 'pop_add':
                headerText = 'Add new Banner_Hi';
                break;
            case 'pop_view':
                headerText = 'View Banner_Hi';
                break;
        }
        return headerText;
    }

}
