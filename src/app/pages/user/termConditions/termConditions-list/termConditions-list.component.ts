import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { TermCondition } from '../../../../core/model';
import { TermConditionsService } from '../termConditions.service';
import { TermConditionStore } from '../termConditions.store';
import { TermConditionsEditDialogComponent } from '../termConditions-edit/termConditions-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { TermConditionsViewDialogComponent } from '../termConditions-view/termConditions-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-termConditions-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './termConditions-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class TermConditionsListComponent extends ListComponent<TermCondition> {
    typeName = 'termCondition';
    readonly store = inject(TermConditionStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public termConditionsService: TermConditionsService) {
        super(termConditionsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_termConditions_list';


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

        this.currentRoute = 'termConditions';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? TermConditionsViewDialogComponent : TermConditionsEditDialogComponent;
        return TermConditionsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: TermCondition, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit TermCondition';
                break;
            case 'pop_add':
                headerText = 'Add new TermCondition';
                break;
            case 'pop_view':
                headerText = 'View TermCondition';
                break;
        }
        return headerText;
    }
}
