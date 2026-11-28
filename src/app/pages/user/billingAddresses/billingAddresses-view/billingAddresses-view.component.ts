import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BillingAddress } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BillingAddressesService } from '../billingAddresses.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { BillingAddressStore } from '../billingAddresses.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class BillingAddressesBaseViewComponent extends BaseViewComponent<BillingAddress> {
    override navigatePath = 'billingAddresses';

    override stepsData = ['billingAddresses.form_detail.fields.Step1'];
    readonly store = inject(BillingAddressStore);
    constructor(
        public billingAddressesService: BillingAddressesService
    ) {
        super(billingAddressesService);
        this.setStore(this.store);

    }
    createForm(id: string, isDialog: boolean = false) {
        this.viewId = id;
        this.isDialog = isDialog;

        if (id) {
            this.getData(id);
        }

    }

    override edit() {
        BaseService.helperService.routeNavigate(this.navigatePath + '/edit/' + this.item.id);
    }
}



@Component({
    selector: 'app-billingAddresses-view',
    templateUrl: './billingAddresses-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BillingAddressesViewComponent extends BillingAddressesBaseViewComponent implements OnInit {
    billingAddressForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override billingAddressesService: BillingAddressesService
    ) {
        super(billingAddressesService);
    }

    ngOnInit() {
        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        if (idText) {
            id = idText;
        }
        this.createForm(id);
        this.bindSteps();
    }
}


@Component({
    templateUrl: './billingAddresses-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BillingAddressesViewDialogComponent extends BillingAddressesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override billingAddressesService: BillingAddressesService
    ) {
        super(billingAddressesService);
    }

    ngOnInit() {

        const id = this.config.data.id;
        this.createForm(id, true);
        this.bindSteps();
    }

    override navigateHome() {
        this.ref.close('refresh');
    }
}
