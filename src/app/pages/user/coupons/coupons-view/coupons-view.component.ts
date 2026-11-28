import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Coupon } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { CouponsService } from '../coupons.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CouponStore } from '../coupons.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class CouponsBaseViewComponent extends BaseViewComponent<Coupon> {
    override navigatePath = 'coupons';

    override stepsData = ['coupons.form_detail.fields.Step1'];
    readonly store = inject(CouponStore);
    constructor(
        public couponsService: CouponsService
    ) {
        super(couponsService);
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
    selector: 'app-coupons-view',
    templateUrl: './coupons-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class CouponsViewComponent extends CouponsBaseViewComponent implements OnInit {
    couponForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override couponsService: CouponsService
    ) {
        super(couponsService);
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
    templateUrl: './coupons-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class CouponsViewDialogComponent extends CouponsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override couponsService: CouponsService
    ) {
        super(couponsService);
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
