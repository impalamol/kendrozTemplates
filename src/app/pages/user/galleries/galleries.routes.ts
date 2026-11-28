import { Routes } from '@angular/router';

import { GalleriesListComponent } from './galleries-list/galleries-list.component';
import { GalleriesImportComponent } from './galleries-import/galleries-import.component';
import { GalleriesEditComponent } from './galleries-edit/galleries-edit.component';
import { GalleriesViewComponent } from './galleries-view/galleries-view.component';
import { GalleriesHomeComponent } from './galleries-home/galleries-home.component';

const routes: Routes = [
    { path: '', component: GalleriesListComponent },
    { path: 'home', component: GalleriesHomeComponent },
    { path: 'import', component: GalleriesImportComponent },
    { path: 'add', component: GalleriesEditComponent },
    { path: 'edit/:id', component: GalleriesEditComponent },
    { path: ':id', component: GalleriesViewComponent }
];

export default routes;
