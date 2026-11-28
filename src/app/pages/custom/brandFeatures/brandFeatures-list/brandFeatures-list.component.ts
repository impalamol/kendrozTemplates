import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { BrandFeature } from '../../../../core/model';
import { BrandFeaturesService } from '../brandFeatures.service';
import { BrandFeatureStore } from '../brandFeatures.store';
import { BrandFeaturesEditDialogComponent } from '../brandFeatures-edit/brandFeatures-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { BrandFeaturesViewDialogComponent } from '../brandFeatures-view/brandFeatures-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-brandFeatures-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './brandFeatures-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class BrandFeaturesListComponent extends ListComponent<BrandFeature> {
    typeName = 'brandFeature';
    readonly store = inject(BrandFeatureStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public brandFeaturesService: BrandFeaturesService) {
        super(brandFeaturesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_brandFeatures_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Feature' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'icon', header: 'Icon' }, 
			 {field: 'sortOrder', header: 'Sort Order' }, 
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

        this.currentRoute = 'brandFeatures';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BrandFeaturesViewDialogComponent : BrandFeaturesEditDialogComponent;
        return BrandFeaturesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: BrandFeature, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit BrandFeature';
                break;
            case 'pop_add':
                headerText = 'Add new BrandFeature';
                break;
            case 'pop_view':
                headerText = 'View BrandFeature';
                break;
        }
        return headerText;
    }
}
