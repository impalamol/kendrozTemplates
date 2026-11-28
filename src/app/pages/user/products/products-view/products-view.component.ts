import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Product } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '../products.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { ProductStore } from '../products.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class ProductsBaseViewComponent extends BaseViewComponent<Product> {
    override navigatePath = 'products';

    override stepsData = ['products.form_detail.fields.Step1'];
    readonly store = inject(ProductStore);
    constructor(
        public productsService: ProductsService
    ) {
        super(productsService);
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
    selector: 'app-products-view',
    templateUrl: './products-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ProductsViewComponent extends ProductsBaseViewComponent implements OnInit {
    productForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override productsService: ProductsService
    ) {
        super(productsService);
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
    templateUrl: './products-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ProductsViewDialogComponent extends ProductsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override productsService: ProductsService
    ) {
        super(productsService);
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
