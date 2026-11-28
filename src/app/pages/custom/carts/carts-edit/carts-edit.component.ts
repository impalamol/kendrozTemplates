import { Component, OnInit,inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Cart } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { CartsService } from '../carts.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { CartStore } from '../carts.store';

export class CartsBaseEditComponent extends BaseEditComponent<Cart> {
    override navigatePath = 'carts';
    override type = 'Cart'
    
 override stepsData = [ 'carts.form_detail.fields.Step1'];
 override stepsValidateControls = ['name,productId,qty,regularPrice,salePrice,couponDiscount,igst,sgst,cgst,totalGst,totalAmount,appUserId,image,slug,minQty'];
    

    

    lookupService: LookupService;
    readonly store = inject(CartStore);
    constructor(
        public cartsService: CartsService
    ) {
        super(cartsService);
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
        const item: Cart = {};
        //set default values here
        // item.publish = '';
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Cart) {
        return itemValue;
    }

    preNext(): void {
        
    }

    getDefaultModel(item: Cart) {
        return item;
    }

    override bindDropDown() {
        

    }

    override setDateCalenderValues(item:any) {
        

        return item;
    }
}



@Component({
    selector: 'app-carts-edit',
    templateUrl: './carts-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class CartsEditComponent extends CartsBaseEditComponent implements OnInit {
    cartForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override cartsService: CartsService
    ) {
        super(cartsService);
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
    templateUrl: './carts-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class CartsEditDialogComponent extends CartsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override cartsService: CartsService
    ) {
        super(cartsService);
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



