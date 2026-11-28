import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PushNotificationMapper } from '../../../../core/model';
import { PushNotificationMappersService } from '../pushNotificationMappers.service';
import { PushNotificationMappersEditDialogComponent } from '../pushNotificationMappers-edit/pushNotificationMappers-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { PushNotificationMappersViewDialogComponent } from '../pushNotificationMappers-view/pushNotificationMappers-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { PushNotificationMapperStore } from '../pushNotificationMappers.store';
@Component({
    selector: 'app-pushNotificationMappers-home',
    templateUrl: './pushNotificationMappers-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class PushNotificationMappersHomeComponent extends HomeComponent<PushNotificationMapper> {
    typeName = 'pushNotificationMapper';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(PushNotificationMapperStore);
    pushNotificationMappersService = inject(PushNotificationMappersService);
    override elementRef = inject(ElementRef);
    pushNotificationMappersData: PushNotificationMapper[] = [];

    constructor() {
        super(inject(PushNotificationMappersService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.pushNotificationMappersData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'pushNotificationMappers';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? PushNotificationMappersViewDialogComponent : PushNotificationMappersEditDialogComponent;
    }

    getDialogHeaderText(item: PushNotificationMapper, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit PushNotificationMapper';
                break;
            case 'pop_add':
                headerText = 'Add new PushNotificationMapper';
                break;
            case 'pop_view':
                headerText = 'View PushNotificationMapper';
                break;
        }
        return headerText;
    }

}
