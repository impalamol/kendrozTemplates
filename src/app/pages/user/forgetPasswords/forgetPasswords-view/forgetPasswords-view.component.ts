import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ForgetPassword } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ForgetPasswordsService } from '../forgetPasswords.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { ForgetPasswordStore } from '../forgetPasswords.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class ForgetPasswordsBaseViewComponent extends BaseViewComponent<ForgetPassword> {
    override navigatePath = 'forgetPasswords';

    override stepsData = ['forgetPasswords.form_detail.fields.Step1'];
    readonly store = inject(ForgetPasswordStore);
    constructor(
        public forgetPasswordsService: ForgetPasswordsService
    ) {
        super(forgetPasswordsService);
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
    selector: 'app-forgetPasswords-view',
    templateUrl: './forgetPasswords-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ForgetPasswordsViewComponent extends ForgetPasswordsBaseViewComponent implements OnInit {
    forgetPasswordForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override forgetPasswordsService: ForgetPasswordsService
    ) {
        super(forgetPasswordsService);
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
    templateUrl: './forgetPasswords-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ForgetPasswordsViewDialogComponent extends ForgetPasswordsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override forgetPasswordsService: ForgetPasswordsService
    ) {
        super(forgetPasswordsService);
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
