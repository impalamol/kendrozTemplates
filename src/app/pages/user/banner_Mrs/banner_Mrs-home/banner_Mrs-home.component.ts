import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Banner_Mr } from '../../../../core/model';
import { Banner_MrsService } from '../banner_Mrs.service';
import { Banner_MrsEditDialogComponent } from '../banner_Mrs-edit/banner_Mrs-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { Banner_MrsViewDialogComponent } from '../banner_Mrs-view/banner_Mrs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { Banner_MrStore } from '../banner_Mrs.store';
@Component({
    selector: 'app-banner_Mrs-home',
    templateUrl: './banner_Mrs-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class Banner_MrsHomeComponent extends HomeComponent<Banner_Mr> {
    typeName = 'banner_Mr';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(Banner_MrStore);
    banner_MrsService = inject(Banner_MrsService);
    override elementRef = inject(ElementRef);
    banner_MrsData: Banner_Mr[] = [];

    constructor() {
        super(inject(Banner_MrsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.banner_MrsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'banner_Mrs';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? Banner_MrsViewDialogComponent : Banner_MrsEditDialogComponent;
    }

    getDialogHeaderText(item: Banner_Mr, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Banner_Mr';
                break;
            case 'pop_add':
                headerText = 'Add new Banner_Mr';
                break;
            case 'pop_view':
                headerText = 'View Banner_Mr';
                break;
        }
        return headerText;
    }

}
