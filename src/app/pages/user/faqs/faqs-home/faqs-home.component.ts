import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Faq } from '../../../../core/model';
import { FaqsService } from '../faqs.service';
import { FaqsEditDialogComponent } from '../faqs-edit/faqs-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { FaqsViewDialogComponent } from '../faqs-view/faqs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { FaqStore } from '../faqs.store';
@Component({
    selector: 'app-faqs-home',
    templateUrl: './faqs-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class FaqsHomeComponent extends HomeComponent<Faq> {
    typeName = 'faq';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(FaqStore);
    faqsService = inject(FaqsService);
    override elementRef = inject(ElementRef);
    faqsData: Faq[] = [];

    constructor() {
        super(inject(FaqsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.faqsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'faqs';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? FaqsViewDialogComponent : FaqsEditDialogComponent;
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
