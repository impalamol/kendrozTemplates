import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ProductFaq } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ProductFaqsService } from '../productFaqs.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { ProductFaqStore } from '../productFaqs.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class ProductFaqsBaseViewComponent extends BaseViewComponent<ProductFaq> {
    override navigatePath = 'productFaqs';

    override stepsData = ['productFaqs.form_detail.fields.Step1'];
    readonly store = inject(ProductFaqStore);
    constructor(
        public productFaqsService: ProductFaqsService
    ) {
        super(productFaqsService);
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
    selector: 'app-productFaqs-view',
    templateUrl: './productFaqs-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ProductFaqsViewComponent extends ProductFaqsBaseViewComponent implements OnInit {
    productFaqForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override productFaqsService: ProductFaqsService
    ) {
        super(productFaqsService);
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
    templateUrl: './productFaqs-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ProductFaqsViewDialogComponent extends ProductFaqsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override productFaqsService: ProductFaqsService
    ) {
        super(productFaqsService);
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
