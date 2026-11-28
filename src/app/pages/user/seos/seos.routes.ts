import { Routes } from '@angular/router';

import { SeosListComponent } from './seos-list/seos-list.component';
import { SeosImportComponent } from './seos-import/seos-import.component';
import { SeosEditComponent } from './seos-edit/seos-edit.component';
import { SeosViewComponent } from './seos-view/seos-view.component';
import { SeosHomeComponent } from './seos-home/seos-home.component';

const routes: Routes = [
    { path: '', component: SeosListComponent },
    { path: 'home', component: SeosHomeComponent },
    { path: 'import', component: SeosImportComponent },
    { path: 'add', component: SeosEditComponent },
    { path: 'edit/:id', component: SeosEditComponent },
    { path: ':id', component: SeosViewComponent }
];

export default routes;
