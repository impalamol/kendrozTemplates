import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BrandFeature } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BrandFeaturesService } from '../brandFeatures.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { BrandFeatureStore } from '../brandFeatures.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class BrandFeaturesBaseViewComponent extends BaseViewComponent<BrandFeature> {
    override navigatePath = 'brandFeatures';

    override stepsData = ['brandFeatures.form_detail.fields.Step1'];
    readonly store = inject(BrandFeatureStore);
    constructor(
        public brandFeaturesService: BrandFeaturesService
    ) {
        super(brandFeaturesService);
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
    selector: 'app-brandFeatures-view',
    templateUrl: './brandFeatures-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BrandFeaturesViewComponent extends BrandFeaturesBaseViewComponent implements OnInit {
    brandFeatureForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override brandFeaturesService: BrandFeaturesService
    ) {
        super(brandFeaturesService);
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
    templateUrl: './brandFeatures-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BrandFeaturesViewDialogComponent extends BrandFeaturesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override brandFeaturesService: BrandFeaturesService
    ) {
        super(brandFeaturesService);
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
