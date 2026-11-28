import { Routes } from '@angular/router';

import { BlogCategoriesListComponent } from './blogCategories-list/blogCategories-list.component';
import { BlogCategoriesImportComponent } from './blogCategories-import/blogCategories-import.component';
import { BlogCategoriesEditComponent } from './blogCategories-edit/blogCategories-edit.component';
import { BlogCategoriesViewComponent } from './blogCategories-view/blogCategories-view.component';
import { BlogCategoriesHomeComponent } from './blogCategories-home/blogCategories-home.component';

const routes: Routes = [
    { path: '', component: BlogCategoriesListComponent },
    { path: 'home', component: BlogCategoriesHomeComponent },
    { path: 'import', component: BlogCategoriesImportComponent },
    { path: 'add', component: BlogCategoriesEditComponent },
    { path: 'edit/:id', component: BlogCategoriesEditComponent },
    { path: ':id', component: BlogCategoriesViewComponent }
];

export default routes;
