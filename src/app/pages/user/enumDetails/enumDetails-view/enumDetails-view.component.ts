import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { EnumDetail } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { EnumDetailsService } from '../enumDetails.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { EnumDetailStore } from '../enumDetails.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class EnumDetailsBaseViewComponent extends BaseViewComponent<EnumDetail> {
    override navigatePath = 'enumDetails';

    override stepsData = ['enumDetails.form_detail.fields.Step1'];
    readonly store = inject(EnumDetailStore);
    constructor(
        public enumDetailsService: EnumDetailsService
    ) {
        super(enumDetailsService);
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
    selector: 'app-enumDetails-view',
    templateUrl: './enumDetails-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class EnumDetailsViewComponent extends EnumDetailsBaseViewComponent implements OnInit {
    enumDetailForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override enumDetailsService: EnumDetailsService
    ) {
        super(enumDetailsService);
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
    templateUrl: './enumDetails-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class EnumDetailsViewDialogComponent extends EnumDetailsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override enumDetailsService: EnumDetailsService
    ) {
        super(enumDetailsService);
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
