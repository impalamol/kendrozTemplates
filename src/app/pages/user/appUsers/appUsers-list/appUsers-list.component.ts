import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppUser } from '../../../../core/model';
import { AppUsersService } from '../appUsers.service';
import { AppUserStore } from '../appUsers.store';
import { AppUsersEditDialogComponent } from '../appUsers-edit/appUsers-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { AppUsersViewDialogComponent } from '../appUsers-view/appUsers-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-appUsers-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './appUsers-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class AppUsersListComponent extends ListComponent<AppUser> {
    typeName = 'appUser';
    readonly store = inject(AppUserStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public appUsersService: AppUsersService) {
        super(appUsersService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_appUsers_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Vendor Name' }, 
			 {field: 'email', header: 'Email' }, 
			 {field: 'isActive', header: 'IsActive' }, 
			 {field: 'mobile', header: 'Mobile' }, 
			 {field: 'vendorId', header: 'Vendor' }, 
			 {field: 'vendorName', header: 'Vendor' }, 
			 {field: 'password', header: 'Password Hash' }, 
			 {field: 'photo', header: 'Photo' }, 
			 {field: 'gender', header: 'Gender' }, 
			 {field: 'birthDate', header: 'Birth Date' }, 
			 {field: 'lastLogin', header: 'Last Login' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'defaultLanguage', header: 'Default Language' }, 
			 {field: 'roleId', header: 'Role' }, 
			 {field: 'roleName', header: 'Role' }, 
			 {field: 'isAdmin', header: 'IsAdmin' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'appUsers';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? AppUsersViewDialogComponent : AppUsersEditDialogComponent;
        return AppUsersViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: AppUser, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppUser';
                break;
            case 'pop_add':
                headerText = 'Add new AppUser';
                break;
            case 'pop_view':
                headerText = 'View AppUser';
                break;
        }
        return headerText;
    }
}
