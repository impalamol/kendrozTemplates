import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { RoleDetail } from '../../../../core/model';
import { RoleDetailsService } from '../roleDetails.service';
import { RoleDetailsEditDialogComponent } from '../roleDetails-edit/roleDetails-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { RoleDetailsViewDialogComponent } from '../roleDetails-view/roleDetails-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { RoleDetailStore } from '../roleDetails.store';
@Component({
    selector: 'app-roleDetails-home',
    templateUrl: './roleDetails-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class RoleDetailsHomeComponent extends HomeComponent<RoleDetail> {
    typeName = 'roleDetail';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(RoleDetailStore);
    roleDetailsService = inject(RoleDetailsService);
    override elementRef = inject(ElementRef);
    roleDetailsData: RoleDetail[] = [];

    constructor() {
        super(inject(RoleDetailsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.roleDetailsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'roleDetails';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? RoleDetailsViewDialogComponent : RoleDetailsEditDialogComponent;
    }

    getDialogHeaderText(item: RoleDetail, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit RoleDetail';
                break;
            case 'pop_add':
                headerText = 'Add new RoleDetail';
                break;
            case 'pop_view':
                headerText = 'View RoleDetail';
                break;
        }
        return headerText;
    }

}
