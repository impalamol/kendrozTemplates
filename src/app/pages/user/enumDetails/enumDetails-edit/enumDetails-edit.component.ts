import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { EnumDetail } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { EnumDetailsService } from '../enumDetails.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { EnumDetailStore } from '../enumDetails.store';

export class EnumDetailsBaseEditComponent extends BaseEditComponent<EnumDetail> {
    override navigatePath = 'enumDetails';
    override type = 'EnumDetail'

    override stepsData = ['enumDetails.form_detail.fields.Step1'];
    override stepsValidateControls = ['uniqueName,name,value,section,isActive,orderNo,importDataId'];



    lookupService: LookupService;
    readonly store = inject(EnumDetailStore);
    constructor(
        public enumDetailsService: EnumDetailsService
    ) {
        super(enumDetailsService);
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
        const item: EnumDetail = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: EnumDetail) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: EnumDetail) {
        return item;
    }

    override bindDropDown() {

    }

    override setDateCalenderValues(item: any) {

        return item;
    }
}



@Component({
    selector: 'app-enumDetails-edit',
    templateUrl: './enumDetails-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class EnumDetailsEditComponent extends EnumDetailsBaseEditComponent implements OnInit {
    enumDetailForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override enumDetailsService: EnumDetailsService
    ) {
        super(enumDetailsService);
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
    templateUrl: './enumDetails-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class EnumDetailsEditDialogComponent extends EnumDetailsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override enumDetailsService: EnumDetailsService
    ) {
        super(enumDetailsService);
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
