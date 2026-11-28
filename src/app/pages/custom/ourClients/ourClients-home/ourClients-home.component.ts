import { Component, ElementRef,inject, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { OurClient } from '../../../../core/model';
import { OurClientsService } from '../ourClients.service';
import { OurClientsEditDialogComponent } from '../ourClients-edit/ourClients-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { OurClientsViewDialogComponent } from '../ourClients-view/ourClients-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { OurClientStore } from '../ourClients.store';
@Component({
    selector: 'app-ourClients-home',
    templateUrl: './ourClients-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})

export class OurClientsHomeComponent extends HomeComponent<OurClient> {
    typeName = 'ourClient';
    htmlHeaderData: any = {};
    readonly store = inject(OurClientStore);
    constructor(public override dialogService: DialogService,
        public router: Router, public override confirmationService: ConfirmationService,
        public ourClientsService: OurClientsService, public override helperService: HelperService, public override elementRef: ElementRef) {
        super(ourClientsService, elementRef);
        this.setStore(this.store);
        this.currentRoute = 'ourClients';
    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? OurClientsViewDialogComponent : OurClientsEditDialogComponent;
        return OurClientsViewDialogComponent;
    }

    getDialogHeaderText(item: OurClient, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppOurClient';
                break;
            case 'pop_add':
                headerText = 'Add new AppOurClient';
                break;
            case 'pop_view':
                headerText = 'View AppOurClient';
                break;
        }
        return headerText;
    }

    override  prepareDynamicHtmlData() {
        this.htmlHeaderData = {
            total: this.listHomeCommonData.summaryData[0].total,
            avgNo: this.listHomeCommonData.summaryData[0].avgNo,
            maxNo: this.listHomeCommonData.summaryData[0].maxNo,
            minNo: this.listHomeCommonData.summaryData[0].minNo,
        }
        console.log('this.listHomeCommonData', this.listHomeCommonData);
    }

}

