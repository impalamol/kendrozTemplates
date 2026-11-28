import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Subscriber } from '../../../../core/model';
import { SubscribersService } from '../subscribers.service';
import { SubscribersEditDialogComponent } from '../subscribers-edit/subscribers-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SubscribersViewDialogComponent } from '../subscribers-view/subscribers-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { SubscriberStore } from '../subscribers.store';
@Component({
    selector: 'app-subscribers-home',
    templateUrl: './subscribers-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class SubscribersHomeComponent extends HomeComponent<Subscriber> {
    typeName = 'subscriber';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(SubscriberStore);
    subscribersService = inject(SubscribersService);
    override elementRef = inject(ElementRef);
    subscribersData: Subscriber[] = [];

    constructor() {
        super(inject(SubscribersService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.subscribersData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'subscribers';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? SubscribersViewDialogComponent : SubscribersEditDialogComponent;
    }

    getDialogHeaderText(item: Subscriber, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Subscriber';
                break;
            case 'pop_add':
                headerText = 'Add new Subscriber';
                break;
            case 'pop_view':
                headerText = 'View Subscriber';
                break;
        }
        return headerText;
    }

}
