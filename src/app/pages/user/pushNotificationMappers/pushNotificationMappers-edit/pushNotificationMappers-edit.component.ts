import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { PushNotificationMapper } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { PushNotificationMappersService } from '../pushNotificationMappers.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { PushNotificationMapperStore } from '../pushNotificationMappers.store';

export class PushNotificationMappersBaseEditComponent extends BaseEditComponent<PushNotificationMapper> {
    override navigatePath = 'pushNotificationMappers';
    override type = 'PushNotificationMapper'

    override stepsData = ['pushNotificationMappers.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,token,appUserId,lastUsedDate,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;
    calendarLastUsedDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(PushNotificationMapperStore);
    constructor(
        public pushNotificationMappersService: PushNotificationMappersService
    ) {
        super(pushNotificationMappersService);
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
        const item: PushNotificationMapper = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: PushNotificationMapper) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: PushNotificationMapper) {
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
        if (item.lastUsedDate) {
            this.calendarLastUsedDate = new Date(item.lastUsedDate);
        }
        return item;
    }
}



@Component({
    selector: 'app-pushNotificationMappers-edit',
    templateUrl: './pushNotificationMappers-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class PushNotificationMappersEditComponent extends PushNotificationMappersBaseEditComponent implements OnInit {
    pushNotificationMapperForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override pushNotificationMappersService: PushNotificationMappersService
    ) {
        super(pushNotificationMappersService);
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
    templateUrl: './pushNotificationMappers-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class PushNotificationMappersEditDialogComponent extends PushNotificationMappersBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override pushNotificationMappersService: PushNotificationMappersService
    ) {
        super(pushNotificationMappersService);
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
