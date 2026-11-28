import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ForgetPassword } from '../../../../core/model';
import { ForgetPasswordsService } from '../forgetPasswords.service';
import { ForgetPasswordsEditDialogComponent } from '../forgetPasswords-edit/forgetPasswords-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ForgetPasswordsViewDialogComponent } from '../forgetPasswords-view/forgetPasswords-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ForgetPasswordStore } from '../forgetPasswords.store';
@Component({
    selector: 'app-forgetPasswords-home',
    templateUrl: './forgetPasswords-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class ForgetPasswordsHomeComponent extends HomeComponent<ForgetPassword> {
    typeName = 'forgetPassword';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(ForgetPasswordStore);
    forgetPasswordsService = inject(ForgetPasswordsService);
    override elementRef = inject(ElementRef);
    forgetPasswordsData: ForgetPassword[] = [];

    constructor() {
        super(inject(ForgetPasswordsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.forgetPasswordsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'forgetPasswords';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? ForgetPasswordsViewDialogComponent : ForgetPasswordsEditDialogComponent;
    }

    getDialogHeaderText(item: ForgetPassword, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit ForgetPassword';
                break;
            case 'pop_add':
                headerText = 'Add new ForgetPassword';
                break;
            case 'pop_view':
                headerText = 'View ForgetPassword';
                break;
        }
        return headerText;
    }

}
