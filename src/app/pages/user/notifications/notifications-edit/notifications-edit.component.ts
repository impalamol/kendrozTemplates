import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Notification } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { NotificationsService } from '../notifications.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { NotificationStore } from '../notifications.store';

export class NotificationsBaseEditComponent extends BaseEditComponent<Notification> {
    override navigatePath = 'notifications';
    override type = 'Notification'

    override stepsData = ['notifications.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,url,validFrom,validTill,shortDescription,description,isActive,image,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;
    calendarValidFrom: Date|null = null;
    calendarValidTill: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(NotificationStore);
    constructor(
        public notificationsService: NotificationsService
    ) {
        super(notificationsService);
        this.setStore(this.store);
        this.lookupService = inject(LookupService);
        const injector = AppInjectorBase.getInjector();
    }
    createForm(id: string, isDialog: boolean = false) {
        this.editId = id;
        this.isDialog = isDialog;

        if (id) {
            this.getData(id);
            // this.bindDropDown() => Added in the Subscribe method.
        } else {
            this.item = {};
            const defaultItem = this.getDefaultModelBase();
            this.model = { ...defaultItem };
            this.bindDropDown();
        }

    }

    getDefaultModelBase() {
        const item: Notification = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Notification) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Notification) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getData('Vendor', true).subscribe(list => {
            this.listVendor = list;
            if (this.item && this.item.vendorId) {
                const selectedList = list.filter((a: any) => a.id == this.item.vendorId);
                if (selectedList.length) {
                    this.selectedVendor = selectedList[0];
                }
            }
        });
    }

    override setDateCalenderValues(item: any) {
        if (item.validFrom) {
            this.calendarValidFrom = new Date(item.validFrom);
        }
        if (item.validTill) {
            this.calendarValidTill = new Date(item.validTill);
        }
        return item;
    }
}



@Component({
    selector: 'app-notifications-edit',
    templateUrl: './notifications-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class NotificationsEditComponent extends NotificationsBaseEditComponent implements OnInit {
    notificationForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override notificationsService: NotificationsService
    ) {
        super(notificationsService);
    }

    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
    ionViewWillEnter() {
        // Clear cached item so the store always performs a fresh API fetch.
        // Without this, navigating to the same ID a second time would be
        // silently skipped by withPageItem's dedup filter.
        this.storeBase?.clearItem?.();

        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        if (idText) {
            id = idText;
        }

        this.createForm(id);
    }
}


@Component({
    templateUrl: './notifications-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class NotificationsEditDialogComponent extends NotificationsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override notificationsService: NotificationsService
    ) {
        super(notificationsService);
    }
    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
    ionViewWillEnter() {

        const id = this.config.data.id;
        this.createForm(id, true);
    }

    override navigateHome() {
        this.ref.close('refresh');
    }
}
