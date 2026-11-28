import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { VendorConfigurationDesign } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { VendorConfigurationDesignsService } from '../vendorConfigurationDesigns.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { VendorConfigurationDesignStore } from '../vendorConfigurationDesigns.store';

export class VendorConfigurationDesignsBaseEditComponent extends BaseEditComponent<VendorConfigurationDesign> {
    override navigatePath = 'vendorConfigurationDesigns';
    override type = 'VendorConfigurationDesign'

    override stepsData = ['vendorConfigurationDesigns.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,tempDetail,logoImage,faviconImage,vendorId,status,sellerState,allowCodPayment,paymentDetail'];

    listVendor: any[] = [];
    selectedVendor: any = null;
    listStatus: any[] = [];
    selectedStatus: any = null;

    lookupService: LookupService;
    readonly store = inject(VendorConfigurationDesignStore);
    constructor(
        public vendorConfigurationDesignsService: VendorConfigurationDesignsService
    ) {
        super(vendorConfigurationDesignsService);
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
        const item: VendorConfigurationDesign = {};
        item.allowCodPayment = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: VendorConfigurationDesign) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: VendorConfigurationDesign) {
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
    selector: 'app-vendorConfigurationDesigns-edit',
    templateUrl: './vendorConfigurationDesigns-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class VendorConfigurationDesignsEditComponent extends VendorConfigurationDesignsBaseEditComponent implements OnInit {
    vendorConfigurationDesignForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override vendorConfigurationDesignsService: VendorConfigurationDesignsService
    ) {
        super(vendorConfigurationDesignsService);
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
    templateUrl: './vendorConfigurationDesigns-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class VendorConfigurationDesignsEditDialogComponent extends VendorConfigurationDesignsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override vendorConfigurationDesignsService: VendorConfigurationDesignsService
    ) {
        super(vendorConfigurationDesignsService);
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
