import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ProductFaq } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ProductFaqsService } from '../productFaqs.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { ProductFaqStore } from '../productFaqs.store';

export class ProductFaqsBaseEditComponent extends BaseEditComponent<ProductFaq> {
    override navigatePath = 'productFaqs';
    override type = 'ProductFaq'

    override stepsData = ['productFaqs.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,answer,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(ProductFaqStore);
    constructor(
        public productFaqsService: ProductFaqsService
    ) {
        super(productFaqsService);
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
        const item: ProductFaq = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: ProductFaq) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: ProductFaq) {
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
    selector: 'app-productFaqs-edit',
    templateUrl: './productFaqs-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ProductFaqsEditComponent extends ProductFaqsBaseEditComponent implements OnInit {
    productFaqForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override productFaqsService: ProductFaqsService
    ) {
        super(productFaqsService);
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
    templateUrl: './productFaqs-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ProductFaqsEditDialogComponent extends ProductFaqsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override productFaqsService: ProductFaqsService
    ) {
        super(productFaqsService);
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
