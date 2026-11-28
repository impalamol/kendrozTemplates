import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { OrderDetail } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { OrderDetailsService } from '../orderDetails.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { OrderDetailStore } from '../orderDetails.store';

export class OrderDetailsBaseEditComponent extends BaseEditComponent<OrderDetail> {
    override navigatePath = 'orderDetails';
    override type = 'OrderDetail'

    override stepsData = ['orderDetails.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,orderId,productId,isRefund,qty,regularPrice,salePrice,regularShippingAmount,couponDiscount,refundedAmount,igst,sgst,cgst,totalGst,totalAmount,image,slug,minQty,orderStatus,parentSku,igstAmount,sgstAmount,cgstAmount,totalGstPer,gstType,returnRequestDate,returnReason,returnComment,vendorId'];

    listOrderStatus: any[] = [];
    selectedOrderStatus: any = null;
    listGstType: any[] = [];
    selectedGstType: any = null;
    listVendor: any[] = [];
    selectedVendor: any = null;
    calendarReturnRequestDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(OrderDetailStore);
    constructor(
        public orderDetailsService: OrderDetailsService
    ) {
        super(orderDetailsService);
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
        const item: OrderDetail = {};
        item.isRefund = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: OrderDetail) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: OrderDetail) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getDataEnum('OrderStatus').subscribe(list => {
            this.listOrderStatus = list;
            if (this.item?.orderStatus) {
                this.selectedOrderStatus = list.find(a => a.value === this.item.orderStatus) ?? null;
            }
        });

        this.lookupService.getDataEnum('GstType').subscribe(list => {
            this.listGstType = list;
            if (this.item?.gstType) {
                this.selectedGstType = list.find(a => a.value === this.item.gstType) ?? null;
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
        if (item.returnRequestDate) {
            this.calendarReturnRequestDate = new Date(item.returnRequestDate);
        }
        return item;
    }
}



@Component({
    selector: 'app-orderDetails-edit',
    templateUrl: './orderDetails-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class OrderDetailsEditComponent extends OrderDetailsBaseEditComponent implements OnInit {
    orderDetailForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override orderDetailsService: OrderDetailsService
    ) {
        super(orderDetailsService);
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
    templateUrl: './orderDetails-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class OrderDetailsEditDialogComponent extends OrderDetailsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override orderDetailsService: OrderDetailsService
    ) {
        super(orderDetailsService);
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
