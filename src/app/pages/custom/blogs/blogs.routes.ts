import { Routes } from '@angular/router';

import { BlogsListComponent } from './blogs-list/blogs-list.component';
import { BlogsImportComponent } from './blogs-import/blogs-import.component';
import { BlogsEditComponent } from './blogs-edit/blogs-edit.component';
import { BlogsViewComponent } from './blogs-view/blogs-view.component';
import { BlogsHomeComponent } from './blogs-home/blogs-home.component';

const routes: Routes = [
    { path: '', component: BlogsListComponent },
    { path: 'home', component: BlogsHomeComponent },
    { path: 'import', component: BlogsImportComponent },
    { path: 'add', component: BlogsEditComponent },
    { path: 'edit/:id', component: BlogsEditComponent },
    { path: ':id', component: BlogsViewComponent }
];

export default routes;
