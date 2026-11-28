import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { OurVideo } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { OurVideosService } from '../ourVideos.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { OurVideoStore } from '../ourVideos.store';

export class OurVideosBaseEditComponent extends BaseEditComponent<OurVideo> {
    override navigatePath = 'ourVideos';
    override type = 'OurVideo'

    override stepsData = ['ourVideos.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,videoLink,isActive,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(OurVideoStore);
    constructor(
        public ourVideosService: OurVideosService
    ) {
        super(ourVideosService);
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
        const item: OurVideo = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: OurVideo) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: OurVideo) {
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
    selector: 'app-ourVideos-edit',
    templateUrl: './ourVideos-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class OurVideosEditComponent extends OurVideosBaseEditComponent implements OnInit {
    ourVideoForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override ourVideosService: OurVideosService
    ) {
        super(ourVideosService);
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
    templateUrl: './ourVideos-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class OurVideosEditDialogComponent extends OurVideosBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override ourVideosService: OurVideosService
    ) {
        super(ourVideosService);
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
