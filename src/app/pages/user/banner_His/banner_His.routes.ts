import { Routes } from '@angular/router';

import { Banner_HisListComponent } from './banner_His-list/banner_His-list.component';
import { Banner_HisImportComponent } from './banner_His-import/banner_His-import.component';
import { Banner_HisEditComponent } from './banner_His-edit/banner_His-edit.component';
import { Banner_HisViewComponent } from './banner_His-view/banner_His-view.component';
import { Banner_HisHomeComponent } from './banner_His-home/banner_His-home.component';

const routes: Routes = [
    { path: '', component: Banner_HisListComponent },
    { path: 'home', component: Banner_HisHomeComponent },
    { path: 'import', component: Banner_HisImportComponent },
    { path: 'add', component: Banner_HisEditComponent },
    { path: 'edit/:id', component: Banner_HisEditComponent },
    { path: ':id', component: Banner_HisViewComponent }
];

export default routes;
