import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subscriber } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { SubscribersService } from '../subscribers.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { SubscriberStore } from '../subscribers.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class SubscribersBaseViewComponent extends BaseViewComponent<Subscriber> {
    override navigatePath = 'subscribers';

    override stepsData = ['subscribers.form_detail.fields.Step1'];
    readonly store = inject(SubscriberStore);
    constructor(
        public subscribersService: SubscribersService
    ) {
        super(subscribersService);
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
    selector: 'app-subscribers-view',
    templateUrl: './subscribers-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class SubscribersViewComponent extends SubscribersBaseViewComponent implements OnInit {
    subscriberForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override subscribersService: SubscribersService
    ) {
        super(subscribersService);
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
    templateUrl: './subscribers-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class SubscribersViewDialogComponent extends SubscribersBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override subscribersService: SubscribersService
    ) {
        super(subscribersService);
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
