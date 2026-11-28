import { Routes } from '@angular/router';

import { ClientCategoriesListComponent } from './clientCategories-list/clientCategories-list.component';
import { ClientCategoriesImportComponent } from './clientCategories-import/clientCategories-import.component';
import { ClientCategoriesEditComponent } from './clientCategories-edit/clientCategories-edit.component';
import { ClientCategoriesViewComponent } from './clientCategories-view/clientCategories-view.component';
import { ClientCategoriesHomeComponent } from './clientCategories-home/clientCategories-home.component';

const routes: Routes = [
    { path: '', component: ClientCategoriesListComponent },
    { path: 'home', component: ClientCategoriesHomeComponent },
    { path: 'import', component: ClientCategoriesImportComponent },
    { path: 'add', component: ClientCategoriesEditComponent },
    { path: 'edit/:id', component: ClientCategoriesEditComponent },
    { path: ':id', component: ClientCategoriesViewComponent }
];

export default routes;
