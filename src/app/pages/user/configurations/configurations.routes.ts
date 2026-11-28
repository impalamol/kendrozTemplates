import { Routes } from '@angular/router';

import { ConfigurationsListComponent } from './configurations-list/configurations-list.component';
import { ConfigurationsImportComponent } from './configurations-import/configurations-import.component';
import { ConfigurationsEditComponent } from './configurations-edit/configurations-edit.component';
import { ConfigurationsViewComponent } from './configurations-view/configurations-view.component';
import { ConfigurationsHomeComponent } from './configurations-home/configurations-home.component';

const routes: Routes = [
    { path: '', component: ConfigurationsListComponent },
    { path: 'home', component: ConfigurationsHomeComponent },
    { path: 'import', component: ConfigurationsImportComponent },
    { path: 'add', component: ConfigurationsEditComponent },
    { path: 'edit/:id', component: ConfigurationsEditComponent },
    { path: ':id', component: ConfigurationsViewComponent }
];

export default routes;
