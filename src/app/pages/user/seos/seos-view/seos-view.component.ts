import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Seo } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { SeosService } from '../seos.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { SeoStore } from '../seos.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class SeosBaseViewComponent extends BaseViewComponent<Seo> {
    override navigatePath = 'seos';

    override stepsData = ['seos.form_detail.fields.Step1'];
    readonly store = inject(SeoStore);
    constructor(
        public seosService: SeosService
    ) {
        super(seosService);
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
    selector: 'app-seos-view',
    templateUrl: './seos-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class SeosViewComponent extends SeosBaseViewComponent implements OnInit {
    seoForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override seosService: SeosService
    ) {
        super(seosService);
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
    templateUrl: './seos-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class SeosViewDialogComponent extends SeosBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override seosService: SeosService
    ) {
        super(seosService);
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
