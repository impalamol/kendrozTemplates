import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PushNotificationMapper } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { PushNotificationMappersService } from '../pushNotificationMappers.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { PushNotificationMapperStore } from '../pushNotificationMappers.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class PushNotificationMappersBaseViewComponent extends BaseViewComponent<PushNotificationMapper> {
    override navigatePath = 'pushNotificationMappers';

    override stepsData = ['pushNotificationMappers.form_detail.fields.Step1'];
    readonly store = inject(PushNotificationMapperStore);
    constructor(
        public pushNotificationMappersService: PushNotificationMappersService
    ) {
        super(pushNotificationMappersService);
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
    selector: 'app-pushNotificationMappers-view',
    templateUrl: './pushNotificationMappers-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class PushNotificationMappersViewComponent extends PushNotificationMappersBaseViewComponent implements OnInit {
    pushNotificationMapperForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override pushNotificationMappersService: PushNotificationMappersService
    ) {
        super(pushNotificationMappersService);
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
    templateUrl: './pushNotificationMappers-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class PushNotificationMappersViewDialogComponent extends PushNotificationMappersBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override pushNotificationMappersService: PushNotificationMappersService
    ) {
        super(pushNotificationMappersService);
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
