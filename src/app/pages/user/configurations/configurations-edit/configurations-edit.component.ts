import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Configuration } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ConfigurationsService } from '../configurations.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { ConfigurationStore } from '../configurations.store';

export class ConfigurationsBaseEditComponent extends BaseEditComponent<Configuration> {
    override navigatePath = 'configurations';
    override type = 'Configuration'

    override stepsData = ['configurations.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,value,value2,value3,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(ConfigurationStore);
    constructor(
        public configurationsService: ConfigurationsService
    ) {
        super(configurationsService);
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
        const item: Configuration = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Configuration) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Configuration) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getData('Vendor', true).subscribe(list => {
            this.listVendor = list;
            if (this.item && this.item.vendorId) {
                const selectedList = list.filter((a: any) => a.id == this.item.vendorId);
                if (selectedList.length) {
                    this.selectedVendor = selectedList[0];
                }
            }
        });
    }

    override setDateCalenderValues(item: any) {

        return item;
    }
}



@Component({
    selector: 'app-configurations-edit',
    templateUrl: './configurations-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ConfigurationsEditComponent extends ConfigurationsBaseEditComponent implements OnInit {
    configurationForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override configurationsService: ConfigurationsService
    ) {
        super(configurationsService);
    }

    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
    ionViewWillEnter() {
        // Clear cached item so the store always performs a fresh API fetch.
        // Without this, navigating to the same ID a second time would be
        // silently skipped by withPageItem's dedup filter.
        this.storeBase?.clearItem?.();

        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        if (idText) {
            id = idText;
        }

        this.createForm(id);
    }
}


@Component({
    templateUrl: './configurations-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ConfigurationsEditDialogComponent extends ConfigurationsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override configurationsService: ConfigurationsService
    ) {
        super(configurationsService);
    }
    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
    ionViewWillEnter() {

        const id = this.config.data.id;
        this.createForm(id, true);
    }

    override navigateHome() {
        this.ref.close('refresh');
    }
}
