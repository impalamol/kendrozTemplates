import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Banner_Hi } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { Banner_HisService } from '../banner_His.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Banner_HiStore } from '../banner_His.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class Banner_HisBaseViewComponent extends BaseViewComponent<Banner_Hi> {
    override navigatePath = 'banner_His';

    override stepsData = ['banner_His.form_detail.fields.Step1'];
    readonly store = inject(Banner_HiStore);
    constructor(
        public banner_HisService: Banner_HisService
    ) {
        super(banner_HisService);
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
    selector: 'app-banner_His-view',
    templateUrl: './banner_His-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class Banner_HisViewComponent extends Banner_HisBaseViewComponent implements OnInit {
    banner_HiForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override banner_HisService: Banner_HisService
    ) {
        super(banner_HisService);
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
    templateUrl: './banner_His-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class Banner_HisViewDialogComponent extends Banner_HisBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override banner_HisService: Banner_HisService
    ) {
        super(banner_HisService);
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
