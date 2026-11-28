import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { SchemaDetail } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { SchemaDetailsService } from '../schemaDetails.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { SchemaDetailStore } from '../schemaDetails.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class SchemaDetailsBaseViewComponent extends BaseViewComponent<SchemaDetail> {
    override navigatePath = 'schemaDetails';

    override stepsData = ['schemaDetails.form_detail.fields.Step1'];
    readonly store = inject(SchemaDetailStore);
    constructor(
        public schemaDetailsService: SchemaDetailsService
    ) {
        super(schemaDetailsService);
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
    selector: 'app-schemaDetails-view',
    templateUrl: './schemaDetails-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class SchemaDetailsViewComponent extends SchemaDetailsBaseViewComponent implements OnInit {
    schemaDetailForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override schemaDetailsService: SchemaDetailsService
    ) {
        super(schemaDetailsService);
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
    templateUrl: './schemaDetails-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class SchemaDetailsViewDialogComponent extends SchemaDetailsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override schemaDetailsService: SchemaDetailsService
    ) {
        super(schemaDetailsService);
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
