import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { WishList } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { WishListsService } from '../wishLists.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { WishListStore } from '../wishLists.store';

export class WishListsBaseEditComponent extends BaseEditComponent<WishList> {
    override navigatePath = 'wishLists';
    override type = 'WishList'

    override stepsData = ['wishLists.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,productId,appUserId,slug,image,regularPrice,salePrice'];




    lookupService: LookupService;
    readonly store = inject(WishListStore);
    constructor(
        public wishListsService: WishListsService
    ) {
        super(wishListsService);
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
        const item: WishList = {};
        //set default values here
        // item.publish = '';
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: WishList) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: WishList) {
        return item;
    }

    override bindDropDown() {


    }

    override setDateCalenderValues(item: any) {


        return item;
    }
}



@Component({
    selector: 'app-wishLists-edit',
    templateUrl: './wishLists-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class WishListsEditComponent extends WishListsBaseEditComponent implements OnInit {
    wishListForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override wishListsService: WishListsService
    ) {
        super(wishListsService);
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
    templateUrl: './wishLists-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class WishListsEditDialogComponent extends WishListsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override wishListsService: WishListsService
    ) {
        super(wishListsService);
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



