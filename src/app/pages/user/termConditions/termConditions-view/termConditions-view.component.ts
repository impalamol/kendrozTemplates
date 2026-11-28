import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TermCondition } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { TermConditionsService } from '../termConditions.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { TermConditionStore } from '../termConditions.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class TermConditionsBaseViewComponent extends BaseViewComponent<TermCondition> {
    override navigatePath = 'termConditions';

    override stepsData = ['termConditions.form_detail.fields.Step1'];
    readonly store = inject(TermConditionStore);
    constructor(
        public termConditionsService: TermConditionsService
    ) {
        super(termConditionsService);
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
    selector: 'app-termConditions-view',
    templateUrl: './termConditions-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class TermConditionsViewComponent extends TermConditionsBaseViewComponent implements OnInit {
    termConditionForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override termConditionsService: TermConditionsService
    ) {
        super(termConditionsService);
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
    templateUrl: './termConditions-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class TermConditionsViewDialogComponent extends TermConditionsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override termConditionsService: TermConditionsService
    ) {
        super(termConditionsService);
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
