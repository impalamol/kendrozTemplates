import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Leadership } from '../../../../core/model';
import { LeadershipsService } from '../leaderships.service';
import { LeadershipsEditDialogComponent } from '../leaderships-edit/leaderships-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { LeadershipsViewDialogComponent } from '../leaderships-view/leaderships-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { LeadershipStore } from '../leaderships.store';
@Component({
    selector: 'app-leaderships-home',
    templateUrl: './leaderships-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class LeadershipsHomeComponent extends HomeComponent<Leadership> {
    typeName = 'leadership';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(LeadershipStore);
    leadershipsService = inject(LeadershipsService);
    override elementRef = inject(ElementRef);
    leadershipsData: Leadership[] = [];

    constructor() {
        super(inject(LeadershipsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.leadershipsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'leaderships';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? LeadershipsViewDialogComponent : LeadershipsEditDialogComponent;
    }

    getDialogHeaderText(item: Leadership, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Leadership';
                break;
            case 'pop_add':
                headerText = 'Add new Leadership';
                break;
            case 'pop_view':
                headerText = 'View Leadership';
                break;
        }
        return headerText;
    }

}
