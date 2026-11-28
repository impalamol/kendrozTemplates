import { Routes } from '@angular/router';

import { OtpsListComponent } from './otps-list/otps-list.component';
import { OtpsImportComponent } from './otps-import/otps-import.component';
import { OtpsEditComponent } from './otps-edit/otps-edit.component';
import { OtpsViewComponent } from './otps-view/otps-view.component';
import { OtpsHomeComponent } from './otps-home/otps-home.component';

const routes: Routes = [
    { path: '', component: OtpsListComponent },
    { path: 'home', component: OtpsHomeComponent },
    { path: 'import', component: OtpsImportComponent },
    { path: 'add', component: OtpsEditComponent },
    { path: 'edit/:id', component: OtpsEditComponent },
    { path: ':id', component: OtpsViewComponent }
];

export default routes;
