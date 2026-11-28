import { Component, inject, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Brand } from '../../../../core/model';
import { BrandsService } from '../brands.service';
import { BrandStore } from '../brands.store';
import { SharedModule } from '../../../../shared/shared.module';
import { PageBreadcrumbComponent } from '../../../../components/page-breadcrumb/page-breadcrumb.component';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { VariantStore } from '../../../../variant.store';
import { CardGridComponent, CardGridItem } from '../../../../components/card-grid/card-grid.component';

@Component({
    selector: 'app-brands-list',
    standalone: true,
    imports: [SharedModule, PageBreadcrumbComponent, CardGridComponent],
    templateUrl: './brands-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class BrandsListComponent extends ListComponent<Brand> {
    typeName = 'brand';
    readonly store = inject(BrandStore);
    // Brand card look (variant-config.json "brands.brandList")
    readonly variantStore = inject(VariantStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public brandsService: BrandsService) {
        super(brandsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_brands_list';
        this.currentRoute = 'brands';
    }

    /** "Home / Brands", matching the category list page's breadcrumb bar. */
    get breadcrumbLinks() {
        return [{ label: this.translate.instant('brands.list.breadcrumbBrands') }];
    }

    /** Brands shown to shoppers: not deleted, A-Z. */
    get activeBrands(): Brand[] {
        return (this.filteredRows || [])
            .slice()
            .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }

    productLink(brand: Brand): any[] {
        return ['/product/brand', brand.slug || brand.id];
    }

    get brandCardItems(): CardGridItem[] {
        return this.activeBrands.map((brand) => ({ image: brand.icon, name: brand.name, link: this.productLink(brand) }));
    }

    // This page browses brands by navigating to the filtered product list, not via dialogs.
    getComponentForDialog(type: string): any {
        return null;
    }

    getDialogHeaderText(item: Brand, type: string): any {
        return '';
    }
}
