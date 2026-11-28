import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { LimitedTimeSale } from '../../../../core/model';
import { LimitedTimeSalesService } from '../limitedTimeSales.service';
import { LimitedTimeSaleStore } from '../limitedTimeSales.store';
import { LimitedTimeSalesEditDialogComponent } from '../limitedTimeSales-edit/limitedTimeSales-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { LimitedTimeSalesViewDialogComponent } from '../limitedTimeSales-view/limitedTimeSales-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-limitedTimeSales-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './limitedTimeSales-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class LimitedTimeSalesListComponent extends ListComponent<LimitedTimeSale> {
    typeName = 'limitedTimeSale';
    readonly store = inject(LimitedTimeSaleStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public limitedTimeSalesService: LimitedTimeSalesService) {
        super(limitedTimeSalesService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_limitedTimeSales_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Name ' }, 
			 {field: 'startDate', header: 'StartDate' }, 
			 {field: 'endDate', header: 'EndDate' }, 
			 {field: 'sku', header: 'Sku' }, 
			 {field: 'regularPrice', header: 'Regular Price' }, 
			 {field: 'salePrice', header: 'Sale Price' }, 
			 {field: 'upToDiscount', header: 'UpToDiscount' }, 
			 {field: 'minQty', header: 'Minimum Qty' }, 
			 {field: 'importDataId', header: 'Import Data Id' }, 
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

        this.currentRoute = 'limitedTimeSales';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? LimitedTimeSalesViewDialogComponent : LimitedTimeSalesEditDialogComponent;
        return LimitedTimeSalesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: LimitedTimeSale, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit LimitedTimeSale';
                break;
            case 'pop_add':
                headerText = 'Add new LimitedTimeSale';
                break;
            case 'pop_view':
                headerText = 'View LimitedTimeSale';
                break;
        }
        return headerText;
    }
}
