import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { RoleDetail } from '../../../../core/model';
import { RoleDetailsService } from '../roleDetails.service';
import { RoleDetailStore } from '../roleDetails.store';
import { RoleDetailsEditDialogComponent } from '../roleDetails-edit/roleDetails-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { RoleDetailsViewDialogComponent } from '../roleDetails-view/roleDetails-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-roleDetails-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './roleDetails-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class RoleDetailsListComponent extends ListComponent<RoleDetail> {
    typeName = 'roleDetail';
    readonly store = inject(RoleDetailStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public roleDetailsService: RoleDetailsService) {
        super(roleDetailsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_roleDetails_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'roleId', header: 'RoleId' }, 
			 {field: 'action', header: 'Action' }, 
			 {field: 'actionName', header: 'Action' }, 
			 {field: 'hideColumn', header: 'HideColumn' }, 
			 {field: 'hideColumnName', header: 'HideColumn' }, 
			 {field: 'status', header: 'Status' }, 
			 {field: 'statusName', header: 'Status' }, 
			 {field: 'dbStatus', header: 'DbStatus' }, 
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

        this.currentRoute = 'roleDetails';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? RoleDetailsViewDialogComponent : RoleDetailsEditDialogComponent;
        return RoleDetailsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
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
