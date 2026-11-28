import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ImageDocument } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ImageDocumentsService } from '../imageDocuments.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { ImageDocumentStore } from '../imageDocuments.store';

export class ImageDocumentsBaseEditComponent extends BaseEditComponent<ImageDocument> {
    override navigatePath = 'imageDocuments';
    override type = 'ImageDocument'

    override stepsData = ['imageDocuments.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,slug,images,vendorId'];

    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(ImageDocumentStore);
    constructor(
        public imageDocumentsService: ImageDocumentsService
    ) {
        super(imageDocumentsService);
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
        const item: ImageDocument = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: ImageDocument) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: ImageDocument) {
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
    selector: 'app-imageDocuments-edit',
    templateUrl: './imageDocuments-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ImageDocumentsEditComponent extends ImageDocumentsBaseEditComponent implements OnInit {
    imageDocumentForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override imageDocumentsService: ImageDocumentsService
    ) {
        super(imageDocumentsService);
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
    templateUrl: './imageDocuments-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ImageDocumentsEditDialogComponent extends ImageDocumentsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override imageDocumentsService: ImageDocumentsService
    ) {
        super(imageDocumentsService);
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
