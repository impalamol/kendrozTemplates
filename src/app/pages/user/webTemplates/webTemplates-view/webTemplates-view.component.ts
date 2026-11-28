import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { WebTemplate } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { WebTemplatesService } from '../webTemplates.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { WebTemplateStore } from '../webTemplates.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class WebTemplatesBaseViewComponent extends BaseViewComponent<WebTemplate> {
    override navigatePath = 'webTemplates';

    override stepsData = ['webTemplates.form_detail.fields.Step1'];
    readonly store = inject(WebTemplateStore);
    constructor(
        public webTemplatesService: WebTemplatesService
    ) {
        super(webTemplatesService);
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
    selector: 'app-webTemplates-view',
    templateUrl: './webTemplates-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class WebTemplatesViewComponent extends WebTemplatesBaseViewComponent implements OnInit {
    webTemplateForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override webTemplatesService: WebTemplatesService
    ) {
        super(webTemplatesService);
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
    templateUrl: './webTemplates-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class WebTemplatesViewDialogComponent extends WebTemplatesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override webTemplatesService: WebTemplatesService
    ) {
        super(webTemplatesService);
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
