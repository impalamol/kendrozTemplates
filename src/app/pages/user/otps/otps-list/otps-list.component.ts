import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Otp } from '../../../../core/model';
import { OtpsService } from '../otps.service';
import { OtpStore } from '../otps.store';
import { OtpsEditDialogComponent } from '../otps-edit/otps-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { OtpsViewDialogComponent } from '../otps-view/otps-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-otps-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './otps-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class OtpsListComponent extends ListComponent<Otp> {
    typeName = 'otp';
    readonly store = inject(OtpStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public otpsService: OtpsService) {
        super(otpsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_otps_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'mobileNo', header: 'Mobile Number' }, 
			 {field: 'email', header: 'Email' }, 
			 {field: 'otpNo', header: 'OTP Number' }, 
			 {field: 'expiryDate', header: 'ExpiryDate' }, 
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

        this.currentRoute = 'otps';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? OtpsViewDialogComponent : OtpsEditDialogComponent;
        return OtpsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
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
