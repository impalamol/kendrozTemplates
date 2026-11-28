import { Routes } from '@angular/router';

import { ProductsListComponent } from './products-list/products-list.component';
import { ProductsImportComponent } from './products-import/products-import.component';
import { ProductsEditComponent } from './products-edit/products-edit.component';
import { ProductsViewComponent } from './products-view/products-view.component';
import { ProductsHomeComponent } from './products-home/products-home.component';

const routes: Routes = [
    { path: '', component: ProductsListComponent },
    { path: 'home', component: ProductsHomeComponent },
    { path: 'import', component: ProductsImportComponent },
    { path: 'add', component: ProductsEditComponent },
    { path: 'edit/:id', component: ProductsEditComponent },
    { path: ':id', component: ProductsViewComponent }
];

export default routes;
