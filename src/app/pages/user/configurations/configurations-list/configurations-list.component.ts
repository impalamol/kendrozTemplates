import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Configuration } from '../../../../core/model';
import { ConfigurationsService } from '../configurations.service';
import { ConfigurationStore } from '../configurations.store';
import { ConfigurationsEditDialogComponent } from '../configurations-edit/configurations-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ConfigurationsViewDialogComponent } from '../configurations-view/configurations-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-configurations-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './configurations-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class ConfigurationsListComponent extends ListComponent<Configuration> {
    typeName = 'configuration';
    readonly store = inject(ConfigurationStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public configurationsService: ConfigurationsService) {
        super(configurationsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_configurations_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name' }, 
			 {field: 'value', header: 'Value' }, 
			 {field: 'value2', header: 'Additional Info' }, 
			 {field: 'value3', header: 'Additional Info 2' }, 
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

        this.currentRoute = 'configurations';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? ConfigurationsViewDialogComponent : ConfigurationsEditDialogComponent;
        return ConfigurationsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Configuration, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Configuration';
                break;
            case 'pop_add':
                headerText = 'Add new Configuration';
                break;
            case 'pop_view':
                headerText = 'View Configuration';
                break;
        }
        return headerText;
    }
}
