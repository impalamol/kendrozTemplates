import { Routes } from '@angular/router';

import { ProductFaqsListComponent } from './productFaqs-list/productFaqs-list.component';
import { ProductFaqsImportComponent } from './productFaqs-import/productFaqs-import.component';
import { ProductFaqsEditComponent } from './productFaqs-edit/productFaqs-edit.component';
import { ProductFaqsViewComponent } from './productFaqs-view/productFaqs-view.component';
import { ProductFaqsHomeComponent } from './productFaqs-home/productFaqs-home.component';

const routes: Routes = [
    { path: '', component: ProductFaqsListComponent },
    { path: 'home', component: ProductFaqsHomeComponent },
    { path: 'import', component: ProductFaqsImportComponent },
    { path: 'add', component: ProductFaqsEditComponent },
    { path: 'edit/:id', component: ProductFaqsEditComponent },
    { path: ':id', component: ProductFaqsViewComponent }
];

export default routes;
