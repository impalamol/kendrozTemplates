import { Component, OnInit,inject } from '@angular/core';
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

 override stepsData = [ 'buyOrders.form_detail.fields.Step1'];
 override stepsValidateControls = ['name,orderId,orderStatus,orderStatusLabel,orderSubStatus,orderSubStatusLabel,appUserId,billingName,billingLastName,billingEmailId,billingMobile,billingCountry,billingCountryLabel,billingAddressLine1,billingAddressLine2,billingCity,billingState,billingPinCode,paymentMethod,paymentMethodLabel,transactionId,shippingName,shippingName,shippingMobile,shippingCountry,shippingCountryLabel,shippingAddressLine1,shippingAddressLine2,shippingCity,shippingState,shippingPinCode,customerProvideNote,subTotalAmount,couponAmount,shippingAmount,totalGstAmount,orderTotalAmt,couponId,couponCode,refundNotes,refundAmount,refundStatus,isShipToDiffAddr,adminDiscountAmount,shippingDiscountAmount,registerUser,paymentId,paymentSignature,paymentStatus,paymentStatusLabel,igst,sgst,cgst,reamrk'];

listOrderStatus:any[] = [];
 listOrderSubStatus:any[] = [];
 listBillingCountry:any[] = [];
 listPaymentMethod:any[] = [];
 listShippingCountry:any[] = [];
 listPaymentStatus:any[] = [];


selectedOrderStatus: any =null;
 selectedOrderSubStatus: any =null;
 selectedBillingCountry: any =null;
 selectedPaymentMethod: any =null;
 selectedShippingCountry: any =null;
 selectedPaymentStatus: any =null;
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
        //set default values here
        // item.publish = '';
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
      if (this.item && this.item.orderStatus) {
        const selectedList = list.filter(a => a.value === this.item.orderStatus);
        if (selectedList.length) {
            this.selectedOrderStatus = selectedList[0];
        }
      }
    });

 this.lookupService.getDataEnum('Country').subscribe(list => {
      this.listBillingCountry = list;
      if (this.item && this.item.billingCountry) {
        const selectedList = list.filter(a => a.value === this.item.billingCountry);
        if (selectedList.length) {
            this.selectedBillingCountry = selectedList[0];
        }
      }
    });
 this.lookupService.getDataEnum('PaymentMethod').subscribe(list => {
      this.listPaymentMethod = list;
      if (this.item && this.item.paymentMethod) {
        const selectedList = list.filter(a => a.value === this.item.paymentMethod);
        if (selectedList.length) {
            this.selectedPaymentMethod = selectedList[0];
        }
      }
    });
 this.lookupService.getDataEnum('Country').subscribe(list => {
      this.listShippingCountry = list;
      if (this.item && this.item.shippingCountry) {
        const selectedList = list.filter(a => a.value === this.item.shippingCountry);
        if (selectedList.length) {
            this.selectedShippingCountry = selectedList[0];
        }
      }
    });
 this.lookupService.getDataEnum('PaymentStatus').subscribe(list => {
      this.listPaymentStatus = list;
      if (this.item && this.item.paymentStatus) {
        const selectedList = list.filter(a => a.value === this.item.paymentStatus);
        if (selectedList.length) {
            this.selectedPaymentStatus = selectedList[0];
        }
      }
    });
    }

    override setDateCalenderValues(item:any) {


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

        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        console.log("idText", idText);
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

    override  navigateHome() {
        this.ref.close('refresh');
    }
}



