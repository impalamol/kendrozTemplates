import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Faq } from '../../../../core/model';
import { FaqsService } from '../faqs.service';
import { FaqStore } from '../faqs.store';
import { FaqsEditDialogComponent } from '../faqs-edit/faqs-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { FaqsViewDialogComponent } from '../faqs-view/faqs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-faqs-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './faqs-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class FaqsListComponent extends ListComponent<Faq> {
    typeName = 'faq';
    readonly store = inject(FaqStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public faqsService: FaqsService) {
        super(faqsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_faqs_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Question' }, 
			 {field: 'answer', header: 'Answer' }, 
			 {field: 'faqType', header: 'FaqType' }, 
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

        this.currentRoute = 'faqs';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? FaqsViewDialogComponent : FaqsEditDialogComponent;
        return FaqsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Faq, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Faq';
                break;
            case 'pop_add':
                headerText = 'Add new Faq';
                break;
            case 'pop_view':
                headerText = 'View Faq';
                break;
        }
        return headerText;
    }
}
