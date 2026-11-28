import { Component, inject, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Collection } from '../../../../core/model';
import { CollectionsService } from '../collections.service';
import { CollectionStore } from '../collections.store';
import { SharedModule } from '../../../../shared/shared.module';
import { PageBreadcrumbComponent } from '../../../../components/page-breadcrumb/page-breadcrumb.component';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { VariantStore } from '../../../../variant.store';
import { CardGridComponent, CardGridItem } from '../../../../components/card-grid/card-grid.component';

@Component({
    selector: 'app-collections-list',
    standalone: true,
    imports: [SharedModule, PageBreadcrumbComponent, CardGridComponent],
    templateUrl: './collections-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class CollectionsListComponent extends ListComponent<Collection> {
    typeName = 'collection';
    readonly store = inject(CollectionStore);
    // Collection card look (variant-config.json "collections.collectionList")
    readonly variantStore = inject(VariantStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public collectionsService: CollectionsService) {
        super(collectionsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_collections_list';
        this.currentRoute = 'collections';
    }

    /** "Home / Collections", matching the category list page's breadcrumb bar. */
    get breadcrumbLinks() {
        return [{ label: this.translate.instant('collections.list.breadcrumbCollections') }];
    }

    /** Collections shown to shoppers: not deleted, A-Z. */
    get activeCollections(): Collection[] {
        return (this.filteredRows || [])
            .slice()
            .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }

    productLink(collection: Collection): any[] {
        return ['/product/collection', collection.slug || collection.id];
    }

    get collectionCardItems(): CardGridItem[] {
        return this.activeCollections.map((collection) => ({ image: collection.icon, name: collection.name, link: this.productLink(collection) }));
    }

    // This page browses collections by navigating to the filtered product list, not via dialogs.
    getComponentForDialog(type: string): any {
        return null;
    }

    getDialogHeaderText(item: Collection, type: string): any {
        return '';
    }
}
