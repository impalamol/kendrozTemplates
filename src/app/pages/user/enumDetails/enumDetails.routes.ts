import { Routes } from '@angular/router';

import { EnumDetailsListComponent } from './enumDetails-list/enumDetails-list.component';
import { EnumDetailsImportComponent } from './enumDetails-import/enumDetails-import.component';
import { EnumDetailsEditComponent } from './enumDetails-edit/enumDetails-edit.component';
import { EnumDetailsViewComponent } from './enumDetails-view/enumDetails-view.component';
import { EnumDetailsHomeComponent } from './enumDetails-home/enumDetails-home.component';

const routes: Routes = [
    { path: '', component: EnumDetailsListComponent },
    { path: 'home', component: EnumDetailsHomeComponent },
    { path: 'import', component: EnumDetailsImportComponent },
    { path: 'add', component: EnumDetailsEditComponent },
    { path: 'edit/:id', component: EnumDetailsEditComponent },
    { path: ':id', component: EnumDetailsViewComponent }
];

export default routes;
