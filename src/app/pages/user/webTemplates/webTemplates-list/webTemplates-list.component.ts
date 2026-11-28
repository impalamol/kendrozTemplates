import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { WebTemplate } from '../../../../core/model';
import { WebTemplatesService } from '../webTemplates.service';
import { WebTemplateStore } from '../webTemplates.store';
import { WebTemplatesEditDialogComponent } from '../webTemplates-edit/webTemplates-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { WebTemplatesViewDialogComponent } from '../webTemplates-view/webTemplates-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-webTemplates-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './webTemplates-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class WebTemplatesListComponent extends ListComponent<WebTemplate> {
    typeName = 'webTemplate';
    readonly store = inject(WebTemplateStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public webTemplatesService: WebTemplatesService) {
        super(webTemplatesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_webTemplates_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'tempDetail', header: 'Description' }, 
			 {field: 'logoImage', header: 'Logo Image' }, 
			 {field: 'faviconImage', header: 'Favicon Image' }, 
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

        this.currentRoute = 'webTemplates';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? WebTemplatesViewDialogComponent : WebTemplatesEditDialogComponent;
        return WebTemplatesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: WebTemplate, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit WebTemplate';
                break;
            case 'pop_add':
                headerText = 'Add new WebTemplate';
                break;
            case 'pop_view':
                headerText = 'View WebTemplate';
                break;
        }
        return headerText;
    }
}
