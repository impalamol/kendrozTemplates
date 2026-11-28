import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { VendorConfigurationDesign } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { VendorConfigurationDesignsService } from '../vendorConfigurationDesigns.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { VendorConfigurationDesignStore } from '../vendorConfigurationDesigns.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class VendorConfigurationDesignsBaseViewComponent extends BaseViewComponent<VendorConfigurationDesign> {
    override navigatePath = 'vendorConfigurationDesigns';

    override stepsData = ['vendorConfigurationDesigns.form_detail.fields.Step1'];
    readonly store = inject(VendorConfigurationDesignStore);
    constructor(
        public vendorConfigurationDesignsService: VendorConfigurationDesignsService
    ) {
        super(vendorConfigurationDesignsService);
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
    selector: 'app-vendorConfigurationDesigns-view',
    templateUrl: './vendorConfigurationDesigns-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class VendorConfigurationDesignsViewComponent extends VendorConfigurationDesignsBaseViewComponent implements OnInit {
    vendorConfigurationDesignForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override vendorConfigurationDesignsService: VendorConfigurationDesignsService
    ) {
        super(vendorConfigurationDesignsService);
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
    templateUrl: './vendorConfigurationDesigns-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class VendorConfigurationDesignsViewDialogComponent extends VendorConfigurationDesignsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override vendorConfigurationDesignsService: VendorConfigurationDesignsService
    ) {
        super(vendorConfigurationDesignsService);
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
