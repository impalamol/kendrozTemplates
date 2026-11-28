import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Notification } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { NotificationsService } from '../notifications.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { NotificationStore } from '../notifications.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class NotificationsBaseViewComponent extends BaseViewComponent<Notification> {
    override navigatePath = 'notifications';

    override stepsData = ['notifications.form_detail.fields.Step1'];
    readonly store = inject(NotificationStore);
    constructor(
        public notificationsService: NotificationsService
    ) {
        super(notificationsService);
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
    selector: 'app-notifications-view',
    templateUrl: './notifications-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class NotificationsViewComponent extends NotificationsBaseViewComponent implements OnInit {
    notificationForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override notificationsService: NotificationsService
    ) {
        super(notificationsService);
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
    templateUrl: './notifications-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class NotificationsViewDialogComponent extends NotificationsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override notificationsService: NotificationsService
    ) {
        super(notificationsService);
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
