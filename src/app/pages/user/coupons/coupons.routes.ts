import { Routes } from '@angular/router';

import { CouponsListComponent } from './coupons-list/coupons-list.component';
import { CouponsImportComponent } from './coupons-import/coupons-import.component';
import { CouponsEditComponent } from './coupons-edit/coupons-edit.component';
import { CouponsViewComponent } from './coupons-view/coupons-view.component';
import { CouponsHomeComponent } from './coupons-home/coupons-home.component';

const routes: Routes = [
    { path: '', component: CouponsListComponent },
    { path: 'home', component: CouponsHomeComponent },
    { path: 'import', component: CouponsImportComponent },
    { path: 'add', component: CouponsEditComponent },
    { path: 'edit/:id', component: CouponsEditComponent },
    { path: ':id', component: CouponsViewComponent }
];

export default routes;
