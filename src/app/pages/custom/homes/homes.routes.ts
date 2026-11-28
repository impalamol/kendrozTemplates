import { Routes } from '@angular/router';


import { HomesListComponent } from './homes-list/homes-list.component';
import { HomesImportComponent } from './homes-import/homes-import.component';
import { HomesEditComponent } from './homes-edit/homes-edit.component';
import { HomesViewComponent } from './homes-view/homes-view.component';
import { HomesHomeComponent } from './homes-home/homes-home.component';

const routes: Routes = [
    { path: '', component: HomesHomeComponent },
    // { path: 'home', component: HomesHomeComponent },
    // { path: 'import', component: HomesImportComponent },
    // { path: 'add', component: HomesEditComponent },
    // { path: 'edit/:id', component: HomesEditComponent },
    // { path: ':id', component: HomesViewComponent }
];

export default routes;
