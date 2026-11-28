import { Routes } from '@angular/router';

import { AboutsListComponent } from './abouts-list/abouts-list.component';
import { AboutsImportComponent } from './abouts-import/abouts-import.component';
import { AboutsEditComponent } from './abouts-edit/abouts-edit.component';
import { AboutsViewComponent } from './abouts-view/abouts-view.component';
import { AboutsHomeComponent } from './abouts-home/abouts-home.component';

const routes: Routes = [
    { path: '', component: AboutsListComponent },
    { path: 'home', component: AboutsHomeComponent },
    { path: 'import', component: AboutsImportComponent },
    { path: 'add', component: AboutsEditComponent },
    { path: 'edit/:id', component: AboutsEditComponent },
    { path: ':id', component: AboutsViewComponent }
];

export default routes;
