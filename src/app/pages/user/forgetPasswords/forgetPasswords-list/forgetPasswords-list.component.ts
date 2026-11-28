import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ForgetPassword } from '../../../../core/model';
import { ForgetPasswordsService } from '../forgetPasswords.service';
import { ForgetPasswordStore } from '../forgetPasswords.store';
import { ForgetPasswordsEditDialogComponent } from '../forgetPasswords-edit/forgetPasswords-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ForgetPasswordsViewDialogComponent } from '../forgetPasswords-view/forgetPasswords-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-forgetPasswords-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './forgetPasswords-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class ForgetPasswordsListComponent extends ListComponent<ForgetPassword> {
    typeName = 'forgetPassword';
    readonly store = inject(ForgetPasswordStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public forgetPasswordsService: ForgetPasswordsService) {
        super(forgetPasswordsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_forgetPasswords_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'expiryDate', header: 'Expiry Date' }, 
			 {field: 'secretCode ', header: 'Secret Code ' }, 
			 {field: 'emailId', header: 'Email Id' }, 
			 {field: 'isActive', header: 'Is Active' }, 
			 {field: 'appUserId', header: 'App User Id' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'forgetPasswords';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? ForgetPasswordsViewDialogComponent : ForgetPasswordsEditDialogComponent;
        return ForgetPasswordsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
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
