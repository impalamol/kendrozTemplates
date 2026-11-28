import { Routes } from '@angular/router';

import { Banner_MrsListComponent } from './banner_Mrs-list/banner_Mrs-list.component';
import { Banner_MrsImportComponent } from './banner_Mrs-import/banner_Mrs-import.component';
import { Banner_MrsEditComponent } from './banner_Mrs-edit/banner_Mrs-edit.component';
import { Banner_MrsViewComponent } from './banner_Mrs-view/banner_Mrs-view.component';
import { Banner_MrsHomeComponent } from './banner_Mrs-home/banner_Mrs-home.component';

const routes: Routes = [
    { path: '', component: Banner_MrsListComponent },
    { path: 'home', component: Banner_MrsHomeComponent },
    { path: 'import', component: Banner_MrsImportComponent },
    { path: 'add', component: Banner_MrsEditComponent },
    { path: 'edit/:id', component: Banner_MrsEditComponent },
    { path: ':id', component: Banner_MrsViewComponent }
];

export default routes;
