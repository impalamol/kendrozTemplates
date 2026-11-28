import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PushNotificationMessage } from '../../../../core/model';
import { PushNotificationMessagesService } from '../pushNotificationMessages.service';
import { PushNotificationMessagesEditDialogComponent } from '../pushNotificationMessages-edit/pushNotificationMessages-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { PushNotificationMessagesViewDialogComponent } from '../pushNotificationMessages-view/pushNotificationMessages-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { PushNotificationMessageStore } from '../pushNotificationMessages.store';
@Component({
    selector: 'app-pushNotificationMessages-home',
    templateUrl: './pushNotificationMessages-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class PushNotificationMessagesHomeComponent extends HomeComponent<PushNotificationMessage> {
    typeName = 'pushNotificationMessage';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(PushNotificationMessageStore);
    pushNotificationMessagesService = inject(PushNotificationMessagesService);
    override elementRef = inject(ElementRef);
    pushNotificationMessagesData: PushNotificationMessage[] = [];

    constructor() {
        super(inject(PushNotificationMessagesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.pushNotificationMessagesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'pushNotificationMessages';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? PushNotificationMessagesViewDialogComponent : PushNotificationMessagesEditDialogComponent;
    }

    getDialogHeaderText(item: PushNotificationMessage, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit PushNotificationMessage';
                break;
            case 'pop_add':
                headerText = 'Add new PushNotificationMessage';
                break;
            case 'pop_view':
                headerText = 'View PushNotificationMessage';
                break;
        }
        return headerText;
    }

}
