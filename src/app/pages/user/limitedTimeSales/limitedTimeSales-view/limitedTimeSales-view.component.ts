import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { LimitedTimeSale } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { LimitedTimeSalesService } from '../limitedTimeSales.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LimitedTimeSaleStore } from '../limitedTimeSales.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class LimitedTimeSalesBaseViewComponent extends BaseViewComponent<LimitedTimeSale> {
    override navigatePath = 'limitedTimeSales';

    override stepsData = ['limitedTimeSales.form_detail.fields.Step1'];
    readonly store = inject(LimitedTimeSaleStore);
    constructor(
        public limitedTimeSalesService: LimitedTimeSalesService
    ) {
        super(limitedTimeSalesService);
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
    selector: 'app-limitedTimeSales-view',
    templateUrl: './limitedTimeSales-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class LimitedTimeSalesViewComponent extends LimitedTimeSalesBaseViewComponent implements OnInit {
    limitedTimeSaleForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override limitedTimeSalesService: LimitedTimeSalesService
    ) {
        super(limitedTimeSalesService);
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
    templateUrl: './limitedTimeSales-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class LimitedTimeSalesViewDialogComponent extends LimitedTimeSalesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override limitedTimeSalesService: LimitedTimeSalesService
    ) {
        super(limitedTimeSalesService);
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
