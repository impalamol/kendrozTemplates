import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Configuration } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ConfigurationsService } from '../configurations.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { ConfigurationStore } from '../configurations.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class ConfigurationsBaseViewComponent extends BaseViewComponent<Configuration> {
    override navigatePath = 'configurations';

    override stepsData = ['configurations.form_detail.fields.Step1'];
    readonly store = inject(ConfigurationStore);
    constructor(
        public configurationsService: ConfigurationsService
    ) {
        super(configurationsService);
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
    selector: 'app-configurations-view',
    templateUrl: './configurations-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ConfigurationsViewComponent extends ConfigurationsBaseViewComponent implements OnInit {
    configurationForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override configurationsService: ConfigurationsService
    ) {
        super(configurationsService);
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
    templateUrl: './configurations-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ConfigurationsViewDialogComponent extends ConfigurationsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override configurationsService: ConfigurationsService
    ) {
        super(configurationsService);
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
