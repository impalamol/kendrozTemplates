import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TermCondition } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { TermConditionsService } from '../termConditions.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { TermConditionStore } from '../termConditions.store';

export class TermConditionsBaseEditComponent extends BaseEditComponent<TermCondition> {
    override navigatePath = 'termConditions';
    override type = 'TermCondition'

    override stepsData = ['termConditions.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,subTitle,description,image,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(TermConditionStore);
    constructor(
        public termConditionsService: TermConditionsService
    ) {
        super(termConditionsService);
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
        const item: TermCondition = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: TermCondition) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: TermCondition) {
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

        return item;
    }
}



@Component({
    selector: 'app-termConditions-edit',
    templateUrl: './termConditions-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class TermConditionsEditComponent extends TermConditionsBaseEditComponent implements OnInit {
    termConditionForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override termConditionsService: TermConditionsService
    ) {
        super(termConditionsService);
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
    templateUrl: './termConditions-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class TermConditionsEditDialogComponent extends TermConditionsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override termConditionsService: TermConditionsService
    ) {
        super(termConditionsService);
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
