import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Enquiry } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { EnquiriesService } from '../enquiries.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { EnquiryStore } from '../enquiries.store';

export class EnquiriesBaseEditComponent extends BaseEditComponent<Enquiry> {
    override navigatePath = 'enquiries';
    override type = 'Enquiry'

    override stepsData = ['enquiries.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,email,mobile,location,company,role,industrieId,otherIndusrtri,productId,description,enquiryType,vendorId'];

    listIndustrie: any[] = [];
    selectedIndustrie: any = null;
    listProduct: any[] = [];
    selectedProduct: any = null;
    listEnquiryType: any[] = [];
    selectedEnquiryType: any = null;
    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(EnquiryStore);
    constructor(
        public enquiriesService: EnquiriesService
    ) {
        super(enquiriesService);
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
        const item: Enquiry = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Enquiry) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Enquiry) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getData('Industrie', true).subscribe(list => {
            this.listIndustrie = list;
            if (this.item && this.item.industrieId) {
                const selectedList = list.filter((a: any) => a.id == this.item.industrieId);
                if (selectedList.length) {
                    this.selectedIndustrie = selectedList[0];
                }
            }
        });

        this.lookupService.getData('Product', true).subscribe(list => {
            this.listProduct = list;
            if (this.item && this.item.productId) {
                const arrList = this.item.productId.split(",");
                const selectedList = list.filter(a => arrList.indexOf("" + a.id) >= 0);
                if (selectedList.length) {
                    this.selectedProduct = selectedList;
                }
            }
        });

        this.lookupService.getDataEnum('EnquiryType').subscribe(list => {
            this.listEnquiryType = list;
            if (this.item?.enquiryType) {
                this.selectedEnquiryType = list.find(a => a.value === this.item.enquiryType) ?? null;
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
    selector: 'app-enquiries-edit',
    templateUrl: './enquiries-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class EnquiriesEditComponent extends EnquiriesBaseEditComponent implements OnInit {
    enquiryForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override enquiriesService: EnquiriesService
    ) {
        super(enquiriesService);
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
    templateUrl: './enquiries-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class EnquiriesEditDialogComponent extends EnquiriesBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override enquiriesService: EnquiriesService
    ) {
        super(enquiriesService);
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
