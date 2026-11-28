import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Banner_Mr } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { Banner_MrsService } from '../banner_Mrs.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { Banner_MrStore } from '../banner_Mrs.store';

export class Banner_MrsBaseEditComponent extends BaseEditComponent<Banner_Mr> {
    override navigatePath = 'banner_Mrs';
    override type = 'Banner_Mr'

    override stepsData = ['banner_Mrs.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,subTitle,shortDescription,isActive,image,description,url,vendorId,buttonText'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(Banner_MrStore);
    constructor(
        public banner_MrsService: Banner_MrsService
    ) {
        super(banner_MrsService);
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
        const item: Banner_Mr = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Banner_Mr) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Banner_Mr) {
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
    selector: 'app-banner_Mrs-edit',
    templateUrl: './banner_Mrs-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class Banner_MrsEditComponent extends Banner_MrsBaseEditComponent implements OnInit {
    banner_MrForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override banner_MrsService: Banner_MrsService
    ) {
        super(banner_MrsService);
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
    templateUrl: './banner_Mrs-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class Banner_MrsEditDialogComponent extends Banner_MrsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override banner_MrsService: Banner_MrsService
    ) {
        super(banner_MrsService);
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
