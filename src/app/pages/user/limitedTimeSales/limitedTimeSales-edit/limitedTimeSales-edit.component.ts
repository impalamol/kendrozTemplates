import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LimitedTimeSale } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { LimitedTimeSalesService } from '../limitedTimeSales.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { LimitedTimeSaleStore } from '../limitedTimeSales.store';

export class LimitedTimeSalesBaseEditComponent extends BaseEditComponent<LimitedTimeSale> {
    override navigatePath = 'limitedTimeSales';
    override type = 'LimitedTimeSale'

    override stepsData = ['limitedTimeSales.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,startDate,endDate,sku,regularPrice,salePrice,upToDiscount,minQty,importDataId,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;
    calendarStartDate: Date|null = null;
    calendarEndDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(LimitedTimeSaleStore);
    constructor(
        public limitedTimeSalesService: LimitedTimeSalesService
    ) {
        super(limitedTimeSalesService);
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
        const item: LimitedTimeSale = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: LimitedTimeSale) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: LimitedTimeSale) {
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
        if (item.startDate) {
            this.calendarStartDate = new Date(item.startDate);
        }
        if (item.endDate) {
            this.calendarEndDate = new Date(item.endDate);
        }
        return item;
    }
}



@Component({
    selector: 'app-limitedTimeSales-edit',
    templateUrl: './limitedTimeSales-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class LimitedTimeSalesEditComponent extends LimitedTimeSalesBaseEditComponent implements OnInit {
    limitedTimeSaleForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override limitedTimeSalesService: LimitedTimeSalesService
    ) {
        super(limitedTimeSalesService);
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
    templateUrl: './limitedTimeSales-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class LimitedTimeSalesEditDialogComponent extends LimitedTimeSalesBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override limitedTimeSalesService: LimitedTimeSalesService
    ) {
        super(limitedTimeSalesService);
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
