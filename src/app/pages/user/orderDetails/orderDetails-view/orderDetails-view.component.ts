import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { OrderDetail } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { OrderDetailsService } from '../orderDetails.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { OrderDetailStore } from '../orderDetails.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class OrderDetailsBaseViewComponent extends BaseViewComponent<OrderDetail> {
    override navigatePath = 'orderDetails';

    override stepsData = ['orderDetails.form_detail.fields.Step1'];
    readonly store = inject(OrderDetailStore);
    constructor(
        public orderDetailsService: OrderDetailsService
    ) {
        super(orderDetailsService);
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
    selector: 'app-orderDetails-view',
    templateUrl: './orderDetails-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class OrderDetailsViewComponent extends OrderDetailsBaseViewComponent implements OnInit {
    orderDetailForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override orderDetailsService: OrderDetailsService
    ) {
        super(orderDetailsService);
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
    templateUrl: './orderDetails-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class OrderDetailsViewDialogComponent extends OrderDetailsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override orderDetailsService: OrderDetailsService
    ) {
        super(orderDetailsService);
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
