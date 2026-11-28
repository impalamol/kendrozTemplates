import { Component, HostListener,inject,effect,ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ImportData } from '../../../../core/model';
import { ImportDatasService } from '../importDatas.service';
import { ImportDataStore } from '../importDatas.store';
import { ImportDatasEditDialogComponent } from '../importDatas-edit/importDatas-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ImportDatasViewDialogComponent } from '../importDatas-view/importDatas-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-importDatas-list',
    standalone:true,
    imports: [SharedModule],
    templateUrl: './importDatas-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class ImportDatasListComponent extends ListComponent<ImportData> {
    typeName = 'importData';
    readonly store = inject(ImportDataStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public importDatasService: ImportDatasService) {
        super(importDatasService,elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_importDatas_list';

        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'fileName', header: 'FileName' }, 
			 {field: 'type', header: 'Type' }, 
			 {field: 'status', header: 'Status' }, 
			 {field: 'userId', header: 'UserId' }, 
			 {field: 'userName', header: 'UserName' }, 
			 {field: 'remark', header: 'Remark' }, 
			 {field: 'createDate', header: 'Create Date' }, 
			 {field: 'updateDate', header: 'Update Date' }, 
			 {field: 'deleteDate', header: 'Delete Date' }, 
			 {field: 'createById', header: 'Create By Id' }, 
			 {field: 'updateById', header: 'Update By Id' }, 
			 {field: 'deleteById', header: 'Delete By Id' }, 
			 {field: 'isDelete', header: 'Is Delete' }, 
 		];

        this.currentRoute = 'importDatas';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? ImportDatasViewDialogComponent : ImportDatasEditDialogComponent;
        return ImportDatasViewDialogComponent;
    }
    goto(url: any) {
        this.helperService.routeNavigate(url);
      }
    getDialogHeaderText(item: ImportData, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit ImportData';
                break;
            case 'pop_add':
                headerText = 'Add new ImportData';
                break;
            case 'pop_view':
                headerText = 'View ImportData';
                break;
        }
        return headerText;
    }
}