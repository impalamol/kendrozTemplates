import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Product } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '../products.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { ProductStore } from '../products.store';

export class ProductsBaseEditComponent extends BaseEditComponent<Product> {
    override navigatePath = 'products';
    override type = 'Product'

    override stepsData = ['products.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,slug,sku,image,videos,size,specifications,shippingAmount,regularPrice,salePrice,sgst,igst,cgst,popularity,rating,categoryId,productStatus,importDataId,relatedProduct,minQty,productFaqId,isActive,deliveredData,totalDeliverProduct,isParent,variableLabel,variableValue,parentSku,comment,isLimitedSale,endDate,brandId,isShowHome,collectionId,vendorId,delegate_AppUser_Id,approver_VendorId,approver_SystemId,trackStock,stockQty,lowStockThreshold'];

    listCategory: any[] = [];
    selectedCategory: any = null;
    listProductStatus: any[] = [];
    selectedProductStatus: any = null;
    listProductFaq: any[] = [];
    selectedProductFaq: any = null;
    listBrand: any[] = [];
    selectedBrand: any = null;
    listCollection: any[] = [];
    selectedCollection: any = null;
    listVendor: any[] = [];
    selectedVendor: any = null;
    listDelegate_AppUser_: any[] = [];
    selectedDelegate_AppUser_: any = null;
    listApprover_Vendor: any[] = [];
    selectedApprover_Vendor: any = null;
    calendarEndDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(ProductStore);
    constructor(
        public productsService: ProductsService
    ) {
        super(productsService);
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
        const item: Product = {};
        item.isActive = true;
        item.isParent = true;
        item.isLimitedSale = true;
        item.isShowHome = true;
        item.trackStock = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Product) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Product) {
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

        this.lookupService.getDataEnum('ProductStatus').subscribe(list => {
            this.listProductStatus = list;
            if (this.item?.productStatus) {
                this.selectedProductStatus = list.find(a => a.value === this.item.productStatus) ?? null;
            }
        });

        this.lookupService.getData('ProductFaq', true).subscribe(list => {
            this.listProductFaq = list;
            if (this.item && this.item.productFaqId) {
                const arrList = this.item.productFaqId.split(",");
                const selectedList = list.filter(a => arrList.indexOf("" + a.id) >= 0);
                if (selectedList.length) {
                    this.selectedProductFaq = selectedList;
                }
            }
        });

        this.lookupService.getData('Brand', true).subscribe(list => {
            this.listBrand = list;
            if (this.item && this.item.brandId) {
                const selectedList = list.filter((a: any) => a.id == this.item.brandId);
                if (selectedList.length) {
                    this.selectedBrand = selectedList[0];
                }
            }
        });

        this.lookupService.getData('Collection', true).subscribe(list => {
            this.listCollection = list;
            if (this.item && this.item.collectionId) {
                const selectedList = list.filter((a: any) => a.id == this.item.collectionId);
                if (selectedList.length) {
                    this.selectedCollection = selectedList[0];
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

        this.lookupService.getData('AppUser', true).subscribe(list => {
            this.listDelegate_AppUser_ = list;
            if (this.item && this.item.delegate_AppUser_Id) {
                const selectedList = list.filter((a: any) => a.id == this.item.delegate_AppUser_Id);
                if (selectedList.length) {
                    this.selectedDelegate_AppUser_ = selectedList[0];
                }
            }
        });

        this.lookupService.getData('Vendor', true).subscribe(list => {
            this.listApprover_Vendor = list;
            if (this.item && this.item.approver_VendorId) {
                const selectedList = list.filter((a: any) => a.id == this.item.approver_VendorId);
                if (selectedList.length) {
                    this.selectedApprover_Vendor = selectedList[0];
                }
            }
        });
    }

    override setDateCalenderValues(item: any) {
        if (item.endDate) {
            this.calendarEndDate = new Date(item.endDate);
        }
        return item;
    }
}



@Component({
    selector: 'app-products-edit',
    templateUrl: './products-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class ProductsEditComponent extends ProductsBaseEditComponent implements OnInit {
    productForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override productsService: ProductsService
    ) {
        super(productsService);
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
    templateUrl: './products-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class ProductsEditDialogComponent extends ProductsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override productsService: ProductsService
    ) {
        super(productsService);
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
