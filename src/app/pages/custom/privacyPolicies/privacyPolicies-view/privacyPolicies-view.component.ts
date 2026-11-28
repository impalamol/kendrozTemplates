import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PrivacyPolicy } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { PrivacyPoliciesService } from '../privacyPolicies.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { PrivacyPolicyStore } from '../privacyPolicies.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class PrivacyPoliciesBaseViewComponent extends BaseViewComponent<PrivacyPolicy> {
    override navigatePath = 'privacyPolicies';

    override stepsData = ['privacyPolicies.form_detail.fields.Step1'];
    readonly store = inject(PrivacyPolicyStore);
    constructor(
        public privacyPoliciesService: PrivacyPoliciesService
    ) {
        super(privacyPoliciesService);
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
    selector: 'app-privacyPolicies-view',
    templateUrl: './privacyPolicies-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class PrivacyPoliciesViewComponent extends PrivacyPoliciesBaseViewComponent implements OnInit {
    privacyPolicyForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override privacyPoliciesService: PrivacyPoliciesService
    ) {
        super(privacyPoliciesService);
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
    templateUrl: './privacyPolicies-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class PrivacyPoliciesViewDialogComponent extends PrivacyPoliciesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override privacyPoliciesService: PrivacyPoliciesService
    ) {
        super(privacyPoliciesService);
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
