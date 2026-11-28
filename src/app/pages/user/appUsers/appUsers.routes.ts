import { Routes } from '@angular/router';

import { AppUsersListComponent } from './appUsers-list/appUsers-list.component';
import { AppUsersImportComponent } from './appUsers-import/appUsers-import.component';
import { AppUsersEditComponent } from './appUsers-edit/appUsers-edit.component';
import { AppUsersViewComponent } from './appUsers-view/appUsers-view.component';
import { AppUsersHomeComponent } from './appUsers-home/appUsers-home.component';

const routes: Routes = [
    { path: '', component: AppUsersListComponent },
    { path: 'home', component: AppUsersHomeComponent },
    { path: 'import', component: AppUsersImportComponent },
    { path: 'add', component: AppUsersEditComponent },
    { path: 'edit/:id', component: AppUsersEditComponent },
    { path: ':id', component: AppUsersViewComponent }
];

export default routes;
