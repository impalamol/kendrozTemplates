import { Routes } from '@angular/router';

import { BlogTestsListComponent } from './blogTests-list/blogTests-list.component';
import { BlogTestsImportComponent } from './blogTests-import/blogTests-import.component';
import { BlogTestsEditComponent } from './blogTests-edit/blogTests-edit.component';
import { BlogTestsViewComponent } from './blogTests-view/blogTests-view.component';
import { BlogTestsHomeComponent } from './blogTests-home/blogTests-home.component';

const routes: Routes = [
    { path: '', component: BlogTestsListComponent },
    { path: 'home', component: BlogTestsHomeComponent },
    { path: 'import', component: BlogTestsImportComponent },
    { path: 'add', component: BlogTestsEditComponent },
    { path: 'edit/:id', component: BlogTestsEditComponent },
    { path: ':id', component: BlogTestsViewComponent }
];

export default routes;
