import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RoleDetail } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { RoleDetailsService } from '../roleDetails.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { RoleDetailStore } from '../roleDetails.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class RoleDetailsBaseViewComponent extends BaseViewComponent<RoleDetail> {
    override navigatePath = 'roleDetails';

    override stepsData = ['roleDetails.form_detail.fields.Step1'];
    readonly store = inject(RoleDetailStore);
    constructor(
        public roleDetailsService: RoleDetailsService
    ) {
        super(roleDetailsService);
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
    selector: 'app-roleDetails-view',
    templateUrl: './roleDetails-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class RoleDetailsViewComponent extends RoleDetailsBaseViewComponent implements OnInit {
    roleDetailForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override roleDetailsService: RoleDetailsService
    ) {
        super(roleDetailsService);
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
    templateUrl: './roleDetails-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class RoleDetailsViewDialogComponent extends RoleDetailsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override roleDetailsService: RoleDetailsService
    ) {
        super(roleDetailsService);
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
