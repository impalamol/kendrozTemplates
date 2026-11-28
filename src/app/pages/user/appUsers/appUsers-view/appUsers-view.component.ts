import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AppUser } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { AppUsersService } from '../appUsers.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { AppUserStore } from '../appUsers.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class AppUsersBaseViewComponent extends BaseViewComponent<AppUser> {
    override navigatePath = 'appUsers';

    override stepsData = ['appUsers.form_detail.fields.Step1', 'appUsers.form_detail.fields.Step2'];
    readonly store = inject(AppUserStore);
    constructor(
        public appUsersService: AppUsersService
    ) {
        super(appUsersService);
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
    selector: 'app-appUsers-view',
    templateUrl: './appUsers-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class AppUsersViewComponent extends AppUsersBaseViewComponent implements OnInit {
    appUserForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override appUsersService: AppUsersService
    ) {
        super(appUsersService);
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
    templateUrl: './appUsers-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class AppUsersViewDialogComponent extends AppUsersBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override appUsersService: AppUsersService
    ) {
        super(appUsersService);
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
