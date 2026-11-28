import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Leadership } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { LeadershipsService } from '../leaderships.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LeadershipStore } from '../leaderships.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class LeadershipsBaseViewComponent extends BaseViewComponent<Leadership> {
    override navigatePath = 'leaderships';

    override stepsData = ['leaderships.form_detail.fields.Step1'];
    readonly store = inject(LeadershipStore);
    constructor(
        public leadershipsService: LeadershipsService
    ) {
        super(leadershipsService);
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
    selector: 'app-leaderships-view',
    templateUrl: './leaderships-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class LeadershipsViewComponent extends LeadershipsBaseViewComponent implements OnInit {
    leadershipForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override leadershipsService: LeadershipsService
    ) {
        super(leadershipsService);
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
    templateUrl: './leaderships-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class LeadershipsViewDialogComponent extends LeadershipsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override leadershipsService: LeadershipsService
    ) {
        super(leadershipsService);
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
