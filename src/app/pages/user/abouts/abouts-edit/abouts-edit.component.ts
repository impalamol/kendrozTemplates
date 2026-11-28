import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { About } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { AboutsService } from '../abouts.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { AboutStore } from '../abouts.store';

export class AboutsBaseEditComponent extends BaseEditComponent<About> {
    override navigatePath = 'abouts';
    override type = 'About'

    override stepsData = ['abouts.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,subTitle,description,image,foundedYear,vendorId,address,locationUrl,mobile'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(AboutStore);
    constructor(
        public aboutsService: AboutsService
    ) {
        super(aboutsService);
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
        const item: About = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: About) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: About) {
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
    selector: 'app-abouts-edit',
    templateUrl: './abouts-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class AboutsEditComponent extends AboutsBaseEditComponent implements OnInit {
    aboutForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override aboutsService: AboutsService
    ) {
        super(aboutsService);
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
    templateUrl: './abouts-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class AboutsEditDialogComponent extends AboutsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override aboutsService: AboutsService
    ) {
        super(aboutsService);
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
