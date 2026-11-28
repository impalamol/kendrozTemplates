import { Routes } from '@angular/router';

import { CategoriesListComponent } from './categories-list/categories-list.component';
import { CategoriesImportComponent } from './categories-import/categories-import.component';
import { CategoriesEditComponent } from './categories-edit/categories-edit.component';
import { CategoriesViewComponent } from './categories-view/categories-view.component';
import { CategoriesHomeComponent } from './categories-home/categories-home.component';

const routes: Routes = [
    { path: '', component: CategoriesListComponent },
    { path: 'home', component: CategoriesHomeComponent },
    { path: 'import', component: CategoriesImportComponent },
    { path: 'add', component: CategoriesEditComponent },
    { path: 'edit/:id', component: CategoriesEditComponent },
    { path: ':id', component: CategoriesViewComponent }
];

export default routes;
