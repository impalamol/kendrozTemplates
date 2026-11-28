import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Enquiry } from '../../../../core/model';
import { EnquiriesService } from '../enquiries.service';
import { EnquiriesEditDialogComponent } from '../enquiries-edit/enquiries-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { EnquiriesViewDialogComponent } from '../enquiries-view/enquiries-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { EnquiryStore } from '../enquiries.store';
@Component({
    selector: 'app-enquiries-home',
    templateUrl: './enquiries-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class EnquiriesHomeComponent extends HomeComponent<Enquiry> {
    typeName = 'enquiry';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(EnquiryStore);
    enquiriesService = inject(EnquiriesService);
    override elementRef = inject(ElementRef);
    enquiriesData: Enquiry[] = [];

    constructor() {
        super(inject(EnquiriesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.enquiriesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'enquiries';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? EnquiriesViewDialogComponent : EnquiriesEditDialogComponent;
    }

    getDialogHeaderText(item: Enquiry, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Enquiry';
                break;
            case 'pop_add':
                headerText = 'Add new Enquiry';
                break;
            case 'pop_view':
                headerText = 'View Enquiry';
                break;
        }
        return headerText;
    }

}
