import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Banner_Mr } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { Banner_MrsService } from '../banner_Mrs.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Banner_MrStore } from '../banner_Mrs.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class Banner_MrsBaseViewComponent extends BaseViewComponent<Banner_Mr> {
    override navigatePath = 'banner_Mrs';

    override stepsData = ['banner_Mrs.form_detail.fields.Step1'];
    readonly store = inject(Banner_MrStore);
    constructor(
        public banner_MrsService: Banner_MrsService
    ) {
        super(banner_MrsService);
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
    selector: 'app-banner_Mrs-view',
    templateUrl: './banner_Mrs-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class Banner_MrsViewComponent extends Banner_MrsBaseViewComponent implements OnInit {
    banner_MrForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override banner_MrsService: Banner_MrsService
    ) {
        super(banner_MrsService);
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
    templateUrl: './banner_Mrs-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class Banner_MrsViewDialogComponent extends Banner_MrsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override banner_MrsService: Banner_MrsService
    ) {
        super(banner_MrsService);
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
