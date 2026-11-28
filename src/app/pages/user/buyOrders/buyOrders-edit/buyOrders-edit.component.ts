import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BuyOrder } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BuyOrdersService } from '../buyOrders.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { BuyOrderStore } from '../buyOrders.store';

export class BuyOrdersBaseEditComponent extends BaseEditComponent<BuyOrder> {
    override navigatePath = 'buyOrders';
    override type = 'BuyOrder'

    override stepsData = ['buyOrders.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,orderId,orderStatus,appUserId,billingName,billingEmailId,billingMobile,billingCountry,billingAddressLine1,billingAddressLine2,billingCity,billingState,billingPinCode,paymentMethod,transactionId,shippingName,shippingMobile,shippingCountry,shippingAddressLine1,shippingAddressLine2,shippingCity,shippingState,shippingPinCode,customerProvideNote,subTotalAmount,couponAmount,shippingAmount,totalGstAmount,orderTotalAmt,couponId,couponCode,refundNotes,refundAmount,refundStatus,shippingDiscountAmount,paymentId,paymentSignature,paymentStatus,igst,sgst,cgst,reamrk,deliveredDate,vendorId'];

    listOrderStatus: any[] = [];
    selectedOrderStatus: any = null;
    listBillingCountry: any[] = [];
    selectedBillingCountry: any = null;
    listPaymentMethod: any[] = [];
    selectedPaymentMethod: any = null;
    listShippingCountry: any[] = [];
    selectedShippingCountry: any = null;
    listPaymentStatus: any[] = [];
    selectedPaymentStatus: any = null;
    listVendor: any[] = [];
    selectedVendor: any = null;
    calendarDeliveredDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(BuyOrderStore);
    constructor(
        public buyOrdersService: BuyOrdersService
    ) {
        super(buyOrdersService);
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
        const item: BuyOrder = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: BuyOrder) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: BuyOrder) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getDataEnum('OrderStatus').subscribe(list => {
            this.listOrderStatus = list;
            if (this.item?.orderStatus) {
                this.selectedOrderStatus = list.find(a => a.value === this.item.orderStatus) ?? null;
            }
        });

        this.lookupService.getDataEnum('Country').subscribe(list => {
            this.listBillingCountry = list;
            if (this.item?.billingCountry) {
                this.selectedBillingCountry = list.find(a => a.value === this.item.billingCountry) ?? null;
            }
        });

        this.lookupService.getDataEnum('PaymentMethod').subscribe(list => {
            this.listPaymentMethod = list;
            if (this.item?.paymentMethod) {
                this.selectedPaymentMethod = list.find(a => a.value === this.item.paymentMethod) ?? null;
            }
        });

        this.lookupService.getDataEnum('Country').subscribe(list => {
            this.listShippingCountry = list;
            if (this.item?.shippingCountry) {
                this.selectedShippingCountry = list.find(a => a.value === this.item.shippingCountry) ?? null;
            }
        });

        this.lookupService.getDataEnum('PaymentStatus').subscribe(list => {
            this.listPaymentStatus = list;
            if (this.item?.paymentStatus) {
                this.selectedPaymentStatus = list.find(a => a.value === this.item.paymentStatus) ?? null;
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
        if (item.deliveredDate) {
            this.calendarDeliveredDate = new Date(item.deliveredDate);
        }
        return item;
    }
}



@Component({
    selector: 'app-buyOrders-edit',
    templateUrl: './buyOrders-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BuyOrdersEditComponent extends BuyOrdersBaseEditComponent implements OnInit {
    buyOrderForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override buyOrdersService: BuyOrdersService
    ) {
        super(buyOrdersService);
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
    templateUrl: './buyOrders-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BuyOrdersEditDialogComponent extends BuyOrdersBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override buyOrdersService: BuyOrdersService
    ) {
        super(buyOrdersService);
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
