import { Routes } from '@angular/router';

import { RoleDetailsListComponent } from './roleDetails-list/roleDetails-list.component';
import { RoleDetailsImportComponent } from './roleDetails-import/roleDetails-import.component';
import { RoleDetailsEditComponent } from './roleDetails-edit/roleDetails-edit.component';
import { RoleDetailsViewComponent } from './roleDetails-view/roleDetails-view.component';
import { RoleDetailsHomeComponent } from './roleDetails-home/roleDetails-home.component';

const routes: Routes = [
    { path: '', component: RoleDetailsListComponent },
    { path: 'home', component: RoleDetailsHomeComponent },
    { path: 'import', component: RoleDetailsImportComponent },
    { path: 'add', component: RoleDetailsEditComponent },
    { path: 'edit/:id', component: RoleDetailsEditComponent },
    { path: ':id', component: RoleDetailsViewComponent }
];

export default routes;
