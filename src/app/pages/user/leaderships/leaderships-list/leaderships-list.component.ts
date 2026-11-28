import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Leadership } from '../../../../core/model';
import { LeadershipsService } from '../leaderships.service';
import { LeadershipStore } from '../leaderships.store';
import { LeadershipsEditDialogComponent } from '../leaderships-edit/leaderships-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { LeadershipsViewDialogComponent } from '../leaderships-view/leaderships-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-leaderships-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './leaderships-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class LeadershipsListComponent extends ListComponent<Leadership> {
    typeName = 'leadership';
    readonly store = inject(LeadershipStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public leadershipsService: LeadershipsService) {
        super(leadershipsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_leaderships_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'designation', header: 'Designation' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'uploadPhoto', header: 'UploadPhoto' }, 
			 {field: 'isActive', header: 'Is Active' }, 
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

        this.currentRoute = 'leaderships';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? LeadershipsViewDialogComponent : LeadershipsEditDialogComponent;
        return LeadershipsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Leadership, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Leadership';
                break;
            case 'pop_add':
                headerText = 'Add new Leadership';
                break;
            case 'pop_view':
                headerText = 'View Leadership';
                break;
        }
        return headerText;
    }
}
