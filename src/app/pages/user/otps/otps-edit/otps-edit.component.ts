import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Otp } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { OtpsService } from '../otps.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { OtpStore } from '../otps.store';

export class OtpsBaseEditComponent extends BaseEditComponent<Otp> {
    override navigatePath = 'otps';
    override type = 'Otp'

    override stepsData = ['otps.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,mobileNo,email,otpNo,expiryDate,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;
    calendarExpiryDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(OtpStore);
    constructor(
        public otpsService: OtpsService
    ) {
        super(otpsService);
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
        const item: Otp = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Otp) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Otp) {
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
        if (item.expiryDate) {
            this.calendarExpiryDate = new Date(item.expiryDate);
        }
        return item;
    }
}



@Component({
    selector: 'app-otps-edit',
    templateUrl: './otps-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class OtpsEditComponent extends OtpsBaseEditComponent implements OnInit {
    otpForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override otpsService: OtpsService
    ) {
        super(otpsService);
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
    templateUrl: './otps-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class OtpsEditDialogComponent extends OtpsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override otpsService: OtpsService
    ) {
        super(otpsService);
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
