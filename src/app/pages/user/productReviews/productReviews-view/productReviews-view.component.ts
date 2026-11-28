import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ProductReview } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ProductReviewsService } from '../productReviews.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { ProductReviewStore } from '../productReviews.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class ProductReviewsBaseViewComponent extends BaseViewComponent<ProductReview> {
    override navigatePath = 'productReviews';

    override stepsData = ['productReviews.form_detail.fields.Step1'];
    readonly store = inject(ProductReviewStore);
    constructor(
        public productReviewsService: ProductReviewsService
    ) {
        super(productReviewsService);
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
    selector: 'app-productReviews-view',
    templateUrl: './productReviews-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ProductReviewsViewComponent extends ProductReviewsBaseViewComponent implements OnInit {
    productReviewForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override productReviewsService: ProductReviewsService
    ) {
        super(productReviewsService);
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
    templateUrl: './productReviews-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ProductReviewsViewDialogComponent extends ProductReviewsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override productReviewsService: ProductReviewsService
    ) {
        super(productReviewsService);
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
