import { Component, OnInit,inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ImportData } from '../../../../core/model';
import { ActivatedRoute, Router } from '@angular/router';
import { ImportDatasService } from '../importDatas.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { ImportDataStore } from '../importDatas.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class ImportDatasBaseViewComponent extends BaseViewComponent<ImportData> {
    override navigatePath = 'importDatas';
    
 override stepsData = [ 'importDatas.form_detail.fields.Step1'];
    readonly store = inject(ImportDataStore);
    constructor(
        public importDatasService: ImportDatasService
    ) {
        super(importDatasService);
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
    selector: 'app-importDatas-view',
    templateUrl: './importDatas-view.component.html',    providers: [ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})
export class ImportDatasViewComponent extends ImportDatasBaseViewComponent implements OnInit {
    importDataForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override importDatasService: ImportDatasService
    ) {
        super(importDatasService);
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
    templateUrl: './importDatas-view.component.html',
    standalone:true,
    imports:[SharedModule]
})
export class ImportDatasViewDialogComponent extends ImportDatasBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override importDatasService: ImportDatasService
    ) {
        super(importDatasService);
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

