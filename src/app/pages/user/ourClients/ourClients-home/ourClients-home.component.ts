import { Component, effect, ElementRef, inject } from '@angular/core';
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
    standalone: true,
    imports: [SharedModule]
})

export class OurClientsHomeComponent extends HomeComponent<OurClient> {
    typeName = 'ourClient';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(OurClientStore);
    ourClientsService = inject(OurClientsService);
    override elementRef = inject(ElementRef);
    ourClientsData: OurClient[] = [];

    constructor() {
        super(inject(OurClientsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.ourClientsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'ourClients';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? OurClientsViewDialogComponent : OurClientsEditDialogComponent;
    }

    getDialogHeaderText(item: OurClient, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit OurClient';
                break;
            case 'pop_add':
                headerText = 'Add new OurClient';
                break;
            case 'pop_view':
                headerText = 'View OurClient';
                break;
        }
        return headerText;
    }

}
