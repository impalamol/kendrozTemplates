import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Otp } from '../../../../core/model';
import { OtpsService } from '../otps.service';
import { OtpsEditDialogComponent } from '../otps-edit/otps-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { OtpsViewDialogComponent } from '../otps-view/otps-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { OtpStore } from '../otps.store';
@Component({
    selector: 'app-otps-home',
    templateUrl: './otps-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class OtpsHomeComponent extends HomeComponent<Otp> {
    typeName = 'otp';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(OtpStore);
    otpsService = inject(OtpsService);
    override elementRef = inject(ElementRef);
    otpsData: Otp[] = [];

    constructor() {
        super(inject(OtpsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.otpsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'otps';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? OtpsViewDialogComponent : OtpsEditDialogComponent;
    }

    getDialogHeaderText(item: Otp, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Otp';
                break;
            case 'pop_add':
                headerText = 'Add new Otp';
                break;
            case 'pop_view':
                headerText = 'View Otp';
                break;
        }
        return headerText;
    }

}
