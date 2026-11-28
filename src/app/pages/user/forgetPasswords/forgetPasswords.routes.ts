import { Routes } from '@angular/router';

import { ForgetPasswordsListComponent } from './forgetPasswords-list/forgetPasswords-list.component';
import { ForgetPasswordsImportComponent } from './forgetPasswords-import/forgetPasswords-import.component';
import { ForgetPasswordsEditComponent } from './forgetPasswords-edit/forgetPasswords-edit.component';
import { ForgetPasswordsViewComponent } from './forgetPasswords-view/forgetPasswords-view.component';
import { ForgetPasswordsHomeComponent } from './forgetPasswords-home/forgetPasswords-home.component';

const routes: Routes = [
    { path: '', component: ForgetPasswordsListComponent },
    { path: 'home', component: ForgetPasswordsHomeComponent },
    { path: 'import', component: ForgetPasswordsImportComponent },
    { path: 'add', component: ForgetPasswordsEditComponent },
    { path: 'edit/:id', component: ForgetPasswordsEditComponent },
    { path: ':id', component: ForgetPasswordsViewComponent }
];

export default routes;
