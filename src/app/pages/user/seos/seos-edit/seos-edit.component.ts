import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Seo } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { SeosService } from '../seos.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { SeoStore } from '../seos.store';

export class SeosBaseEditComponent extends BaseEditComponent<Seo> {
    override navigatePath = 'seos';
    override type = 'Seo'

    override stepsData = ['seos.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,title,description,keyWords,imageUrl,url,mainUrl,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(SeoStore);
    constructor(
        public seosService: SeosService
    ) {
        super(seosService);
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
        const item: Seo = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Seo) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Seo) {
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
    selector: 'app-seos-edit',
    templateUrl: './seos-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class SeosEditComponent extends SeosBaseEditComponent implements OnInit {
    seoForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override seosService: SeosService
    ) {
        super(seosService);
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
    templateUrl: './seos-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class SeosEditDialogComponent extends SeosBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override seosService: SeosService
    ) {
        super(seosService);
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
