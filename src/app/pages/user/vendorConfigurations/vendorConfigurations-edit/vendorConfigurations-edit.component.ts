import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { VendorConfiguration } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { VendorConfigurationsService } from '../vendorConfigurations.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { VendorConfigurationStore } from '../vendorConfigurations.store';

export class VendorConfigurationsBaseEditComponent extends BaseEditComponent<VendorConfiguration> {
    override navigatePath = 'vendorConfigurations';
    override type = 'VendorConfiguration'

    override stepsData = ['vendorConfigurations.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,tempDetail,logoImage,faviconImage,vendorId,status,sellerState,allowCodPayment,paymentDetail'];

    listVendor: any[] = [];
    selectedVendor: any = null;
    listStatus: any[] = [];
    selectedStatus: any = null;

    lookupService: LookupService;
    readonly store = inject(VendorConfigurationStore);
    constructor(
        public vendorConfigurationsService: VendorConfigurationsService
    ) {
        super(vendorConfigurationsService);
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
        const item: VendorConfiguration = {};
        item.allowCodPayment = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: VendorConfiguration) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: VendorConfiguration) {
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

        this.lookupService.getDataEnum('PublishType').subscribe(list => {
            this.listStatus = list;
            if (this.item?.status) {
                this.selectedStatus = list.find(a => a.value === this.item.status) ?? null;
            }
        });
    }

    override setDateCalenderValues(item: any) {

        return item;
    }
}



@Component({
    selector: 'app-vendorConfigurations-edit',
    templateUrl: './vendorConfigurations-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class VendorConfigurationsEditComponent extends VendorConfigurationsBaseEditComponent implements OnInit {
    vendorConfigurationForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override vendorConfigurationsService: VendorConfigurationsService
    ) {
        super(vendorConfigurationsService);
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
    templateUrl: './vendorConfigurations-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class VendorConfigurationsEditDialogComponent extends VendorConfigurationsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override vendorConfigurationsService: VendorConfigurationsService
    ) {
        super(vendorConfigurationsService);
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
