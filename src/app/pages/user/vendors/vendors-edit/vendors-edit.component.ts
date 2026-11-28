import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Vendor } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { VendorsService } from '../vendors.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { VendorStore } from '../vendors.store';

export class VendorsBaseEditComponent extends BaseEditComponent<Vendor> {
    override navigatePath = 'vendors';
    override type = 'Vendor'

    override stepsData = ['vendors.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,vendorCode,businessType,slug,domain,email,mobile,addressLine,city,state,country,pincode,gstNumber,commissionPercent,subscriptionPlan,subscriptionExpiryDate,isApproved,isActive,importDataId,password,photo,roleId'];

    listRole: any[] = [];
    selectedRole: any = null;
    calendarSubscriptionExpiryDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(VendorStore);
    constructor(
        public vendorsService: VendorsService
    ) {
        super(vendorsService);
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
        const item: Vendor = {};
        item.isApproved = true;
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Vendor) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Vendor) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getData('Role', true).subscribe(list => {
            this.listRole = list;
            if (this.item && this.item.roleId) {
                const selectedList = list.filter((a: any) => a.id == this.item.roleId);
                if (selectedList.length) {
                    this.selectedRole = selectedList[0];
                }
            }
        });
    }

    override setDateCalenderValues(item: any) {
        if (item.subscriptionExpiryDate) {
            this.calendarSubscriptionExpiryDate = new Date(item.subscriptionExpiryDate);
        }
        return item;
    }
}



@Component({
    selector: 'app-vendors-edit',
    templateUrl: './vendors-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class VendorsEditComponent extends VendorsBaseEditComponent implements OnInit {
    vendorForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override vendorsService: VendorsService
    ) {
        super(vendorsService);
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
    templateUrl: './vendors-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class VendorsEditDialogComponent extends VendorsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override vendorsService: VendorsService
    ) {
        super(vendorsService);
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
