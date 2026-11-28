import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subscriber } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { SubscribersService } from '../subscribers.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { SubscriberStore } from '../subscribers.store';

export class SubscribersBaseEditComponent extends BaseEditComponent<Subscriber> {
    override navigatePath = 'subscribers';
    override type = 'Subscriber'

    override stepsData = ['subscribers.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,email,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(SubscriberStore);
    constructor(
        public subscribersService: SubscribersService
    ) {
        super(subscribersService);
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
        const item: Subscriber = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Subscriber) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Subscriber) {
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
    selector: 'app-subscribers-edit',
    templateUrl: './subscribers-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class SubscribersEditComponent extends SubscribersBaseEditComponent implements OnInit {
    subscriberForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override subscribersService: SubscribersService
    ) {
        super(subscribersService);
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
    templateUrl: './subscribers-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class SubscribersEditDialogComponent extends SubscribersBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override subscribersService: SubscribersService
    ) {
        super(subscribersService);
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
