import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ProductFaq } from '../../../../core/model';
import { ProductFaqsService } from '../productFaqs.service';
import { ProductFaqStore } from '../productFaqs.store';
import { ProductFaqsEditDialogComponent } from '../productFaqs-edit/productFaqs-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ProductFaqsViewDialogComponent } from '../productFaqs-view/productFaqs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-productFaqs-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './productFaqs-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class ProductFaqsListComponent extends ListComponent<ProductFaq> {
    typeName = 'productFaq';
    readonly store = inject(ProductFaqStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public productFaqsService: ProductFaqsService) {
        super(productFaqsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_productFaqs_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Question' }, 
			 {field: 'answer', header: 'Answer' }, 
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

        this.currentRoute = 'productFaqs';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? ProductFaqsViewDialogComponent : ProductFaqsEditDialogComponent;
        return ProductFaqsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: ProductFaq, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit ProductFaq';
                break;
            case 'pop_add':
                headerText = 'Add new ProductFaq';
                break;
            case 'pop_view':
                headerText = 'View ProductFaq';
                break;
        }
        return headerText;
    }
}
