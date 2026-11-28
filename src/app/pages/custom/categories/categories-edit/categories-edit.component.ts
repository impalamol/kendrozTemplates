import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Category } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { CategoriesService } from '../categories.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { CategoryStore } from '../categories.store';

export class CategoriesBaseEditComponent extends BaseEditComponent<Category> {
    override navigatePath = 'categories';
    override type = 'Category'

    override stepsData = ['categories.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,slug,icon,importDataId,categoryId,isParent,isActive,isShowHome,vendorId'];

    listCategory: any[] = [];
    selectedCategory: any = null;
    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(CategoryStore);
    constructor(
        public categoriesService: CategoriesService
    ) {
        super(categoriesService);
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
        const item: Category = {};
        item.isParent = true;
        item.isActive = true;
        item.isShowHome = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Category) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Category) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getData('Category', true).subscribe(list => {
            this.listCategory = list;
            if (this.item && this.item.categoryId) {
                const selectedList = list.filter((a: any) => a.id == this.item.categoryId);
                if (selectedList.length) {
                    this.selectedCategory = selectedList[0];
                }
            }
        });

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
    selector: 'app-categories-edit',
    templateUrl: './categories-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class CategoriesEditComponent extends CategoriesBaseEditComponent implements OnInit {
    categoryForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override categoriesService: CategoriesService
    ) {
        super(categoriesService);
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
    templateUrl: './categories-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class CategoriesEditDialogComponent extends CategoriesBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override categoriesService: CategoriesService
    ) {
        super(categoriesService);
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
