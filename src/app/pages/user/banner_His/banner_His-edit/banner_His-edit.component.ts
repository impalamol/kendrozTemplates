import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Banner_Hi } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { Banner_HisService } from '../banner_His.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { Banner_HiStore } from '../banner_His.store';

export class Banner_HisBaseEditComponent extends BaseEditComponent<Banner_Hi> {
    override navigatePath = 'banner_His';
    override type = 'Banner_Hi'

    override stepsData = ['banner_His.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,subTitle,shortDescription,isActive,image,description,url,vendorId,buttonText'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(Banner_HiStore);
    constructor(
        public banner_HisService: Banner_HisService
    ) {
        super(banner_HisService);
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
        const item: Banner_Hi = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Banner_Hi) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Banner_Hi) {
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
    selector: 'app-banner_His-edit',
    templateUrl: './banner_His-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class Banner_HisEditComponent extends Banner_HisBaseEditComponent implements OnInit {
    banner_HiForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override banner_HisService: Banner_HisService
    ) {
        super(banner_HisService);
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
    templateUrl: './banner_His-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class Banner_HisEditDialogComponent extends Banner_HisBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override banner_HisService: Banner_HisService
    ) {
        super(banner_HisService);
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
