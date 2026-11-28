import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Cart } from '../../../../core/model';
import { ActivatedRoute, Router } from '@angular/router';
import { CartsService } from '../carts.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CartStore } from '../carts.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class CartsBaseViewComponent extends BaseViewComponent<Cart> {
    override navigatePath = 'carts';

    override stepsData = ['carts.form_detail.fields.Step1'];
    readonly store = inject(CartStore);
    constructor(
        public cartsService: CartsService
    ) {
        super(cartsService);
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
    selector: 'app-carts-view',
    templateUrl: './carts-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class CartsViewComponent extends CartsBaseViewComponent implements OnInit {
    cartForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override cartsService: CartsService
    ) {
        super(cartsService);
    }

    ngOnInit() {
        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        console.log("idText", idText);
        if (idText) {
            id = idText;
        }
        this.createForm(id);
        this.bindSteps();
    }
}


@Component({
    templateUrl: './carts-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class CartsViewDialogComponent extends CartsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override cartsService: CartsService
    ) {
        super(cartsService);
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



