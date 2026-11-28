import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BrandFeature } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BrandFeaturesService } from '../brandFeatures.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { BrandFeatureStore } from '../brandFeatures.store';

export class BrandFeaturesBaseEditComponent extends BaseEditComponent<BrandFeature> {
    override navigatePath = 'brandFeatures';
    override type = 'BrandFeature'

    override stepsData = ['brandFeatures.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,description,icon,sortOrder,isActive,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(BrandFeatureStore);
    constructor(
        public brandFeaturesService: BrandFeaturesService
    ) {
        super(brandFeaturesService);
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
        const item: BrandFeature = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: BrandFeature) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: BrandFeature) {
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
    selector: 'app-brandFeatures-edit',
    templateUrl: './brandFeatures-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BrandFeaturesEditComponent extends BrandFeaturesBaseEditComponent implements OnInit {
    brandFeatureForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override brandFeaturesService: BrandFeaturesService
    ) {
        super(brandFeaturesService);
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
    templateUrl: './brandFeatures-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BrandFeaturesEditDialogComponent extends BrandFeaturesBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override brandFeaturesService: BrandFeaturesService
    ) {
        super(brandFeaturesService);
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
