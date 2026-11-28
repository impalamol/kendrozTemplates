import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PushNotificationMessage } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { PushNotificationMessagesService } from '../pushNotificationMessages.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { PushNotificationMessageStore } from '../pushNotificationMessages.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class PushNotificationMessagesBaseViewComponent extends BaseViewComponent<PushNotificationMessage> {
    override navigatePath = 'pushNotificationMessages';

    override stepsData = ['pushNotificationMessages.form_detail.fields.Step1'];
    readonly store = inject(PushNotificationMessageStore);
    constructor(
        public pushNotificationMessagesService: PushNotificationMessagesService
    ) {
        super(pushNotificationMessagesService);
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
    selector: 'app-pushNotificationMessages-view',
    templateUrl: './pushNotificationMessages-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class PushNotificationMessagesViewComponent extends PushNotificationMessagesBaseViewComponent implements OnInit {
    pushNotificationMessageForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override pushNotificationMessagesService: PushNotificationMessagesService
    ) {
        super(pushNotificationMessagesService);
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
    templateUrl: './pushNotificationMessages-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class PushNotificationMessagesViewDialogComponent extends PushNotificationMessagesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override pushNotificationMessagesService: PushNotificationMessagesService
    ) {
        super(pushNotificationMessagesService);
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
