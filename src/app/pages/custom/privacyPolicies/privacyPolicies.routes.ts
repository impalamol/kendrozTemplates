import { Routes } from '@angular/router';

import { PrivacyPoliciesListComponent } from './privacyPolicies-list/privacyPolicies-list.component';
import { PrivacyPoliciesImportComponent } from './privacyPolicies-import/privacyPolicies-import.component';
import { PrivacyPoliciesEditComponent } from './privacyPolicies-edit/privacyPolicies-edit.component';
import { PrivacyPoliciesViewComponent } from './privacyPolicies-view/privacyPolicies-view.component';
import { PrivacyPoliciesHomeComponent } from './privacyPolicies-home/privacyPolicies-home.component';

const routes: Routes = [
    { path: '', component: PrivacyPoliciesListComponent },
    { path: 'home', component: PrivacyPoliciesHomeComponent },
    { path: 'import', component: PrivacyPoliciesImportComponent },
    { path: 'add', component: PrivacyPoliciesEditComponent },
    { path: 'edit/:id', component: PrivacyPoliciesEditComponent },
    { path: ':id', component: PrivacyPoliciesViewComponent }
];

export default routes;
