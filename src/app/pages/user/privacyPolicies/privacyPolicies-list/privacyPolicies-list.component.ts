import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { PrivacyPolicy } from '../../../../core/model';
import { PrivacyPoliciesService } from '../privacyPolicies.service';
import { PrivacyPolicyStore } from '../privacyPolicies.store';
import { PrivacyPoliciesEditDialogComponent } from '../privacyPolicies-edit/privacyPolicies-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { PrivacyPoliciesViewDialogComponent } from '../privacyPolicies-view/privacyPolicies-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-privacyPolicies-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './privacyPolicies-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class PrivacyPoliciesListComponent extends ListComponent<PrivacyPolicy> {
    typeName = 'privacyPolicy';
    readonly store = inject(PrivacyPolicyStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public privacyPoliciesService: PrivacyPoliciesService) {
        super(privacyPoliciesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_privacyPolicies_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'subTitle', header: 'Sub Title' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'image', header: 'Image' }, 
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

        this.currentRoute = 'privacyPolicies';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? PrivacyPoliciesViewDialogComponent : PrivacyPoliciesEditDialogComponent;
        return PrivacyPoliciesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: PrivacyPolicy, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit PrivacyPolicy';
                break;
            case 'pop_add':
                headerText = 'Add new PrivacyPolicy';
                break;
            case 'pop_view':
                headerText = 'View PrivacyPolicy';
                break;
        }
        return headerText;
    }
}
