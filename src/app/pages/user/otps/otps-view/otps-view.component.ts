import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Otp } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { OtpsService } from '../otps.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { OtpStore } from '../otps.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class OtpsBaseViewComponent extends BaseViewComponent<Otp> {
    override navigatePath = 'otps';

    override stepsData = ['otps.form_detail.fields.Step1'];
    readonly store = inject(OtpStore);
    constructor(
        public otpsService: OtpsService
    ) {
        super(otpsService);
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
    selector: 'app-otps-view',
    templateUrl: './otps-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class OtpsViewComponent extends OtpsBaseViewComponent implements OnInit {
    otpForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override otpsService: OtpsService
    ) {
        super(otpsService);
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
    templateUrl: './otps-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class OtpsViewDialogComponent extends OtpsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override otpsService: OtpsService
    ) {
        super(otpsService);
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
