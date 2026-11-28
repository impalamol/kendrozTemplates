import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Faq } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { FaqsService } from '../faqs.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { FaqStore } from '../faqs.store';

export class FaqsBaseEditComponent extends BaseEditComponent<Faq> {
    override navigatePath = 'faqs';
    override type = 'Faq'

    override stepsData = ['faqs.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,answer,faqType,sortOrder,isActive,vendorId'];

    listFaqType: any[] = [];
    selectedFaqType: any = null;
    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(FaqStore);
    constructor(
        public faqsService: FaqsService
    ) {
        super(faqsService);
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
        const item: Faq = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Faq) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Faq) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getDataEnum('FaqType').subscribe(list => {
            this.listFaqType = list;
            if (this.item?.faqType) {
                this.selectedFaqType = list.find(a => a.value === this.item.faqType) ?? null;
            }
        });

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
    selector: 'app-faqs-edit',
    templateUrl: './faqs-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class FaqsEditComponent extends FaqsBaseEditComponent implements OnInit {
    faqForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override faqsService: FaqsService
    ) {
        super(faqsService);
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
    templateUrl: './faqs-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class FaqsEditDialogComponent extends FaqsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override faqsService: FaqsService
    ) {
        super(faqsService);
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
