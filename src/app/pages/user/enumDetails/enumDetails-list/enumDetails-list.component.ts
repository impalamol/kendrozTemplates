import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { EnumDetail } from '../../../../core/model';
import { EnumDetailsService } from '../enumDetails.service';
import { EnumDetailStore } from '../enumDetails.store';
import { EnumDetailsEditDialogComponent } from '../enumDetails-edit/enumDetails-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { EnumDetailsViewDialogComponent } from '../enumDetails-view/enumDetails-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-enumDetails-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './enumDetails-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class EnumDetailsListComponent extends ListComponent<EnumDetail> {
    typeName = 'enumDetail';
    readonly store = inject(EnumDetailStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public enumDetailsService: EnumDetailsService) {
        super(enumDetailsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_enumDetails_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'uniqueName', header: 'Unique Name' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'value', header: 'Value' }, 
			 {field: 'section', header: 'Section' }, 
			 {field: 'isActive', header: 'Is Active' }, 
			 {field: 'orderNo', header: 'Order No' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'enumDetails';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? EnumDetailsViewDialogComponent : EnumDetailsEditDialogComponent;
        return EnumDetailsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: EnumDetail, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit EnumDetail';
                break;
            case 'pop_add':
                headerText = 'Add new EnumDetail';
                break;
            case 'pop_view':
                headerText = 'View EnumDetail';
                break;
        }
        return headerText;
    }
}
