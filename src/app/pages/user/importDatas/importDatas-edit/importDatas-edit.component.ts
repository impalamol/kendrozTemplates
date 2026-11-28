import { Component, OnInit,inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ImportData } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ImportDatasService } from '../importDatas.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { ImportDataStore } from '../importDatas.store';

export class ImportDatasBaseEditComponent extends BaseEditComponent<ImportData> {
    override navigatePath = 'importDatas';
    override type = 'ImportData'
    
 override stepsData = [ 'importDatas.form_detail.fields.Step1'];
 override stepsValidateControls = ['name,fileName,type,status,userId,userName,remark'];

    lookupService: LookupService;
    readonly store = inject(ImportDataStore);
    constructor(
        public importDatasService: ImportDatasService
    ) {
        super(importDatasService);
        this.setStore(this.store);
        this.lookupService = inject(LookupService);
        const injector = AppInjectorBase.getInjector();
    }
   createForm(id: string, isDialog: boolean = false) {
        this.editId = id;
        this.isDialog = isDialog;

        if (id) {
            this.getData(id);
            // this.bindDropDown() => Added in the Subscribe method.
        } else {
            this.item = {};
            const defaultItem = this.getDefaultModelBase();
            this.model = { ...defaultItem };
            this.bindDropDown();
        }

    }

    getDefaultModelBase() {
        const item: ImportData = {};
        //set default values here
        // item.publish = '';
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: ImportData) {
        return itemValue;
    }

    preNext(): void {
        
    }

    getDefaultModel(item: ImportData) {
        return item;
    }

    override bindDropDown() {

    }

    override setDateCalenderValues(item:any) {

        return item;
    }
}

@Component({
    selector: 'app-importDatas-edit',
    templateUrl: './importDatas-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ImportDatasEditComponent extends ImportDatasBaseEditComponent implements OnInit {
    importDataForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override importDatasService: ImportDatasService
    ) {
        super(importDatasService);
    }

    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
   ionViewWillEnter() {

        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        if (idText) {
            id = idText;
        }

        this.createForm(id);
    }
}

@Component({
    templateUrl: './importDatas-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ImportDatasEditDialogComponent extends ImportDatasBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override importDatasService: ImportDatasService
    ) {
        super(importDatasService);
    }
    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
     ionViewWillEnter() {

        const id = this.config.data.id;
        this.createForm(id, true);
    }

    override  navigateHome() {
        this.ref.close('refresh');
    }
}

