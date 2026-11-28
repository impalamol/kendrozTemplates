import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { VendorConfiguration } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { VendorConfigurationsService } from '../vendorConfigurations.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { VendorConfigurationStore } from '../vendorConfigurations.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class VendorConfigurationsBaseViewComponent extends BaseViewComponent<VendorConfiguration> {
    override navigatePath = 'vendorConfigurations';

    override stepsData = ['vendorConfigurations.form_detail.fields.Step1'];
    readonly store = inject(VendorConfigurationStore);
    constructor(
        public vendorConfigurationsService: VendorConfigurationsService
    ) {
        super(vendorConfigurationsService);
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
    selector: 'app-vendorConfigurations-view',
    templateUrl: './vendorConfigurations-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class VendorConfigurationsViewComponent extends VendorConfigurationsBaseViewComponent implements OnInit {
    vendorConfigurationForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override vendorConfigurationsService: VendorConfigurationsService
    ) {
        super(vendorConfigurationsService);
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
    templateUrl: './vendorConfigurations-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class VendorConfigurationsViewDialogComponent extends VendorConfigurationsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override vendorConfigurationsService: VendorConfigurationsService
    ) {
        super(vendorConfigurationsService);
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
