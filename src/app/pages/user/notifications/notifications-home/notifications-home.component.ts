import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Notification } from '../../../../core/model';
import { NotificationsService } from '../notifications.service';
import { NotificationsEditDialogComponent } from '../notifications-edit/notifications-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { NotificationsViewDialogComponent } from '../notifications-view/notifications-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { NotificationStore } from '../notifications.store';
@Component({
    selector: 'app-notifications-home',
    templateUrl: './notifications-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class NotificationsHomeComponent extends HomeComponent<Notification> {
    typeName = 'notification';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(NotificationStore);
    notificationsService = inject(NotificationsService);
    override elementRef = inject(ElementRef);
    notificationsData: Notification[] = [];

    constructor() {
        super(inject(NotificationsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.notificationsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'notifications';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? NotificationsViewDialogComponent : NotificationsEditDialogComponent;
    }

    getDialogHeaderText(item: Notification, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Notification';
                break;
            case 'pop_add':
                headerText = 'Add new Notification';
                break;
            case 'pop_view':
                headerText = 'View Notification';
                break;
        }
        return headerText;
    }

}
