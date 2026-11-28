import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { EnumDetail } from '../../../../core/model';
import { EnumDetailsService } from '../enumDetails.service';
import { EnumDetailsEditDialogComponent } from '../enumDetails-edit/enumDetails-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { EnumDetailsViewDialogComponent } from '../enumDetails-view/enumDetails-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { EnumDetailStore } from '../enumDetails.store';
@Component({
    selector: 'app-enumDetails-home',
    templateUrl: './enumDetails-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class EnumDetailsHomeComponent extends HomeComponent<EnumDetail> {
    typeName = 'enumDetail';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(EnumDetailStore);
    enumDetailsService = inject(EnumDetailsService);
    override elementRef = inject(ElementRef);
    enumDetailsData: EnumDetail[] = [];

    constructor() {
        super(inject(EnumDetailsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.enumDetailsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'enumDetails';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? EnumDetailsViewDialogComponent : EnumDetailsEditDialogComponent;
    }

    getDialogHeaderText(item: EnumDetail, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit EnumDetail';
                break;
            case 'pop_add':
                headerText = 'Add new EnumDetail';
                break;
            case 'pop_view':
                headerText = 'View EnumDetail';
                break;
        }
        return headerText;
    }

}
