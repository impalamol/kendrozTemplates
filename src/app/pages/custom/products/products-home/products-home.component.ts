import { Component, ElementRef,inject, HostListener } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Product } from '../../../../core/model';
import { ProductsService } from '../products.service';
import { ProductsEditDialogComponent } from '../products-edit/products-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ProductStore } from '../products.store';
import { ProductsCardComponent } from '../../../../components/products-card/products-card.component';

@Component({
    selector: 'app-products-home',
    templateUrl: './products-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone:true,
    imports: [SharedModule, RouterModule, ProductsCardComponent]
})

export class ProductsHomeComponent extends HomeComponent<Product> {
    typeName = 'product';
    htmlHeaderData: any = {};
    productList: any[] = [];
    homepageProducts: any[] = [];
    readonly store = inject(ProductStore);
    constructor(public override dialogService: DialogService,
        public router: Router, public override confirmationService: ConfirmationService,
        public productsService: ProductsService, public override helperService: HelperService, public override elementRef: ElementRef) {
        super(productsService, elementRef);
        this.setStore(this.store);
        this.currentRoute = 'products';
    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? ProductsViewDialogComponent : ProductsEditDialogComponent;
        // return ProductsViewDialogComponent;
    }

    getDialogHeaderText(item: Product, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppProduct';
                break;
            case 'pop_add':
                headerText = 'Add new AppProduct';
                break;
            case 'pop_view':
                headerText = 'View AppProduct';
                break;
        }
        return headerText;
    }

    override  prepareDynamicHtmlData() {
        this.htmlHeaderData = {
            total: this.listHomeCommonData.summaryData[0].total,
            avgNo: this.listHomeCommonData.summaryData[0].avgNo,
            maxNo: this.listHomeCommonData.summaryData[0].maxNo,
            minNo: this.listHomeCommonData.summaryData[0].minNo,
        }
    }

   override ngOnInit(): void {
        this.productsService.getAll({}).subscribe((response) => {
    this.productList = response;

    const allowedSlugs = [
      'melt-blown-cartridge',
      'pleated-cartridge',
      'depth-filter-pads',
      'lenticules',
      'filter-sheet'
    ];

    const filtered = this.productList.filter(p => allowedSlugs.includes(p.slug));
    this.homepageProducts = filtered.sort(
      (a, b) => allowedSlugs.indexOf(a.slug) - allowedSlugs.indexOf(b.slug)
    );

  });
   }

   getProductImage(product: any): string {
  if (!product?.image) return '';

  let images;

  try {
    images = JSON.parse(product.image);
  } catch (e) {
    console.error("Error parsing product.image →", product.image);
    return '';
  }

  if (!images.length || !images[0].filePath) return '';

  let rawPath = images[0].filePath;

  rawPath = rawPath.replace(/\\/g, '/');

  const fileName = rawPath.split('/').pop();

  const encodedFileName = encodeURIComponent(fileName);

  return `https://api-niran.wazl.in/ImportFiles/Product/${encodedFileName}`;
}
}

