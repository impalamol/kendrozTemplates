import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Vendor } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { VendorsService } from '../vendors.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { VendorStore } from '../vendors.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class VendorsBaseViewComponent extends BaseViewComponent<Vendor> {
    override navigatePath = 'vendors';

    override stepsData = ['vendors.form_detail.fields.Step1'];
    readonly store = inject(VendorStore);
    constructor(
        public vendorsService: VendorsService
    ) {
        super(vendorsService);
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
    selector: 'app-vendors-view',
    templateUrl: './vendors-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class VendorsViewComponent extends VendorsBaseViewComponent implements OnInit {
    vendorForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override vendorsService: VendorsService
    ) {
        super(vendorsService);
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
    templateUrl: './vendors-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class VendorsViewDialogComponent extends VendorsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override vendorsService: VendorsService
    ) {
        super(vendorsService);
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
