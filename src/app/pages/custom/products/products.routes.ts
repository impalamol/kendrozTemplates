import { Routes } from '@angular/router';

import { ProductsListComponent } from './products-list/products-list.component';
import { ProductsImportComponent } from './products-import/products-import.component';
import { ProductsEditComponent } from './products-edit/products-edit.component';
import { ProductsViewComponent } from './products-view/products-view.component';
import { ProductsHomeComponent } from './products-home/products-home.component';

const routes: Routes = [
    { path: '', component: ProductsListComponent },
    // /product/category/water-filters: a crawlable URL per category (slug, or the id when a category has no slug)
    { path: 'category/:slug', component: ProductsListComponent },
    // /product/brand/acme: a crawlable URL per brand (slug, or the id when a brand has no slug)
    { path: 'brand/:slug', component: ProductsListComponent },
    // /product/collection/summer-sale: a crawlable URL per collection (slug, or the id when a collection has no slug)
    { path: 'collection/:slug', component: ProductsListComponent },

    { path: ':id', component: ProductsViewComponent }
];

export default routes;
