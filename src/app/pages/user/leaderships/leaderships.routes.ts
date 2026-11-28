import { Routes } from '@angular/router';

import { LeadershipsListComponent } from './leaderships-list/leaderships-list.component';
import { LeadershipsImportComponent } from './leaderships-import/leaderships-import.component';
import { LeadershipsEditComponent } from './leaderships-edit/leaderships-edit.component';
import { LeadershipsViewComponent } from './leaderships-view/leaderships-view.component';
import { LeadershipsHomeComponent } from './leaderships-home/leaderships-home.component';

const routes: Routes = [
    { path: '', component: LeadershipsListComponent },
    { path: 'home', component: LeadershipsHomeComponent },
    { path: 'import', component: LeadershipsImportComponent },
    { path: 'add', component: LeadershipsEditComponent },
    { path: 'edit/:id', component: LeadershipsEditComponent },
    { path: ':id', component: LeadershipsViewComponent }
];

export default routes;
