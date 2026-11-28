import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Role } from '../../../../core/model';
import { RolesService } from '../roles.service';
import { RolesEditDialogComponent } from '../roles-edit/roles-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { RolesViewDialogComponent } from '../roles-view/roles-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { RoleStore } from '../roles.store';
@Component({
    selector: 'app-roles-home',
    templateUrl: './roles-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class RolesHomeComponent extends HomeComponent<Role> {
    typeName = 'role';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(RoleStore);
    rolesService = inject(RolesService);
    override elementRef = inject(ElementRef);
    rolesData: Role[] = [];

    constructor() {
        super(inject(RolesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.rolesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'roles';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? RolesViewDialogComponent : RolesEditDialogComponent;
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
