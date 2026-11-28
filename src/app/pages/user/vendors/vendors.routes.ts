import { Routes } from '@angular/router';

import { VendorsListComponent } from './vendors-list/vendors-list.component';
import { VendorsImportComponent } from './vendors-import/vendors-import.component';
import { VendorsEditComponent } from './vendors-edit/vendors-edit.component';
import { VendorsViewComponent } from './vendors-view/vendors-view.component';
import { VendorsHomeComponent } from './vendors-home/vendors-home.component';

const routes: Routes = [
    { path: '', component: VendorsListComponent },
    { path: 'home', component: VendorsHomeComponent },
    { path: 'import', component: VendorsImportComponent },
    { path: 'add', component: VendorsEditComponent },
    { path: 'edit/:id', component: VendorsEditComponent },
    { path: ':id', component: VendorsViewComponent }
];

export default routes;
