import { Routes } from '@angular/router';

import { RolesListComponent } from './roles-list/roles-list.component';
import { RolesImportComponent } from './roles-import/roles-import.component';
import { RolesEditComponent } from './roles-edit/roles-edit.component';
import { RolesViewComponent } from './roles-view/roles-view.component';
import { RolesHomeComponent } from './roles-home/roles-home.component';

const routes: Routes = [
    { path: '', component: RolesListComponent },
    { path: 'home', component: RolesHomeComponent },
    { path: 'import', component: RolesImportComponent },
    { path: 'add', component: RolesEditComponent },
    { path: 'edit/:id', component: RolesEditComponent },
    { path: ':id', component: RolesViewComponent }
];

export default routes;
