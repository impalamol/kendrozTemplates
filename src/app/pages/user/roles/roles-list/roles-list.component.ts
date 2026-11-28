import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Role } from '../../../../core/model';
import { RolesService } from '../roles.service';
import { RoleStore } from '../roles.store';
import { RolesEditDialogComponent } from '../roles-edit/roles-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { RolesViewDialogComponent } from '../roles-view/roles-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-roles-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './roles-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class RolesListComponent extends ListComponent<Role> {
    typeName = 'role';
    readonly store = inject(RoleStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public rolesService: RolesService) {
        super(rolesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_roles_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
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

        this.currentRoute = 'roles';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? RolesViewDialogComponent : RolesEditDialogComponent;
        return RolesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Role, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Role';
                break;
            case 'pop_add':
                headerText = 'Add new Role';
                break;
            case 'pop_view':
                headerText = 'View Role';
                break;
        }
        return headerText;
    }
}
