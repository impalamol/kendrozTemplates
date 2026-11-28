import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Role } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { RolesService } from '../roles.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { RoleStore } from '../roles.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class RolesBaseViewComponent extends BaseViewComponent<Role> {
    override navigatePath = 'roles';

    override stepsData = ['roles.form_detail.fields.Step1'];
    readonly store = inject(RoleStore);
    constructor(
        public rolesService: RolesService
    ) {
        super(rolesService);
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
    selector: 'app-roles-view',
    templateUrl: './roles-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class RolesViewComponent extends RolesBaseViewComponent implements OnInit {
    roleForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override rolesService: RolesService
    ) {
        super(rolesService);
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
    templateUrl: './roles-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class RolesViewDialogComponent extends RolesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override rolesService: RolesService
    ) {
        super(rolesService);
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
