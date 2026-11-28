import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Brand } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BrandsService } from '../brands.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { BrandStore } from '../brands.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class BrandsBaseViewComponent extends BaseViewComponent<Brand> {
    override navigatePath = 'brands';

    override stepsData = ['brands.form_detail.fields.Step1'];
    readonly store = inject(BrandStore);
    constructor(
        public brandsService: BrandsService
    ) {
        super(brandsService);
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
    selector: 'app-brands-view',
    templateUrl: './brands-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BrandsViewComponent extends BrandsBaseViewComponent implements OnInit {
    brandForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override brandsService: BrandsService
    ) {
        super(brandsService);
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
    templateUrl: './brands-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BrandsViewDialogComponent extends BrandsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override brandsService: BrandsService
    ) {
        super(brandsService);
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
