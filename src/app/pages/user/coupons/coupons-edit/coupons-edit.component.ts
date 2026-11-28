import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Coupon } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { CouponsService } from '../coupons.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { CouponStore } from '../coupons.store';

export class CouponsBaseEditComponent extends BaseEditComponent<Coupon> {
    override navigatePath = 'coupons';
    override type = 'Coupon'

    override stepsData = ['coupons.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,couponCode,discountType,discount,minBill,maxDiscount,validFrom,validTill,usageLimit,isActive,productIds,vendorId'];

    listDiscountType: any[] = [];
    selectedDiscountType: any = null;
    listProduct: any[] = [];
    selectedProduct: any = null;
    listVendor: any[] = [];
    selectedVendor: any = null;
    calendarValidFrom: Date|null = null;
    calendarValidTill: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(CouponStore);
    constructor(
        public couponsService: CouponsService
    ) {
        super(couponsService);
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
        const item: Coupon = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Coupon) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Coupon) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getDataEnum('DiscountType').subscribe(list => {
            this.listDiscountType = list;
            if (this.item?.discountType) {
                this.selectedDiscountType = list.find(a => a.value === this.item.discountType) ?? null;
            }
        });

        this.lookupService.getData('Product', true).subscribe(list => {
            this.listProduct = list;
            if (this.item && this.item.productIds) {
                const arrList = this.item.productIds.split(",");
                const selectedList = list.filter(a => arrList.indexOf("" + a.id) >= 0);
                if (selectedList.length) {
                    this.selectedProduct = selectedList;
                }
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
        if (item.validFrom) {
            this.calendarValidFrom = new Date(item.validFrom);
        }
        if (item.validTill) {
            this.calendarValidTill = new Date(item.validTill);
        }
        return item;
    }
}



@Component({
    selector: 'app-coupons-edit',
    templateUrl: './coupons-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class CouponsEditComponent extends CouponsBaseEditComponent implements OnInit {
    couponForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override couponsService: CouponsService
    ) {
        super(couponsService);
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
    templateUrl: './coupons-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class CouponsEditDialogComponent extends CouponsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override couponsService: CouponsService
    ) {
        super(couponsService);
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
