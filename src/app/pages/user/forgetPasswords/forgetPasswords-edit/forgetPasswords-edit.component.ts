import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ForgetPassword } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ForgetPasswordsService } from '../forgetPasswords.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { ForgetPasswordStore } from '../forgetPasswords.store';

export class ForgetPasswordsBaseEditComponent extends BaseEditComponent<ForgetPassword> {
    override navigatePath = 'forgetPasswords';
    override type = 'ForgetPassword'

    override stepsData = ['forgetPasswords.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,expiryDate,secretCode ,emailId,isActive,appUserId,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;
    calendarExpiryDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(ForgetPasswordStore);
    constructor(
        public forgetPasswordsService: ForgetPasswordsService
    ) {
        super(forgetPasswordsService);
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
        const item: ForgetPassword = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: ForgetPassword) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: ForgetPassword) {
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
    selector: 'app-forgetPasswords-edit',
    templateUrl: './forgetPasswords-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ForgetPasswordsEditComponent extends ForgetPasswordsBaseEditComponent implements OnInit {
    forgetPasswordForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override forgetPasswordsService: ForgetPasswordsService
    ) {
        super(forgetPasswordsService);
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
    templateUrl: './forgetPasswords-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ForgetPasswordsEditDialogComponent extends ForgetPasswordsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override forgetPasswordsService: ForgetPasswordsService
    ) {
        super(forgetPasswordsService);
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
