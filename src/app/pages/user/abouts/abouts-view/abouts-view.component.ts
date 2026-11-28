import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { About } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { AboutsService } from '../abouts.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { AboutStore } from '../abouts.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class AboutsBaseViewComponent extends BaseViewComponent<About> {
    override navigatePath = 'abouts';

    override stepsData = ['abouts.form_detail.fields.Step1'];
    readonly store = inject(AboutStore);
    constructor(
        public aboutsService: AboutsService
    ) {
        super(aboutsService);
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
    selector: 'app-abouts-view',
    templateUrl: './abouts-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class AboutsViewComponent extends AboutsBaseViewComponent implements OnInit {
    aboutForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override aboutsService: AboutsService
    ) {
        super(aboutsService);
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
    templateUrl: './abouts-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class AboutsViewDialogComponent extends AboutsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override aboutsService: AboutsService
    ) {
        super(aboutsService);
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
