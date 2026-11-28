import { Component, OnInit,inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { I18n } from '../../../../core/model';
import { ActivatedRoute, Router } from '@angular/router';
import { I18nService } from '../i18n.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { I18nStore } from '../i18n.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class I18nBaseViewComponent extends BaseViewComponent<I18n> {
    override navigatePath = 'i18n';
    //<<app-step-variables>>
    readonly store = inject(I18nStore);
    constructor(
        public i18nService: I18nService
    ) {
        super(i18nService);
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
    selector: 'app-i18n-view',
    templateUrl: './i18n-view.component.html',    providers: [ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})
export class I18nViewComponent extends I18nBaseViewComponent implements OnInit {
    i18nForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override i18nService: I18nService
    ) {
        super(i18nService);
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
    templateUrl: './i18n-view.component.html',
    standalone:true,
    imports:[SharedModule]
})
export class I18nViewDialogComponent extends I18nBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override i18nService: I18nService
    ) {
        super(i18nService);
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

