import { Routes } from '@angular/router';

import { TermConditionsListComponent } from './termConditions-list/termConditions-list.component';
import { TermConditionsImportComponent } from './termConditions-import/termConditions-import.component';
import { TermConditionsEditComponent } from './termConditions-edit/termConditions-edit.component';
import { TermConditionsViewComponent } from './termConditions-view/termConditions-view.component';
import { TermConditionsHomeComponent } from './termConditions-home/termConditions-home.component';

const routes: Routes = [
    { path: '', component: TermConditionsListComponent },
    { path: 'home', component: TermConditionsHomeComponent },
    { path: 'import', component: TermConditionsImportComponent },
    { path: 'add', component: TermConditionsEditComponent },
    { path: 'edit/:id', component: TermConditionsEditComponent },
    { path: ':id', component: TermConditionsViewComponent }
];

export default routes;
