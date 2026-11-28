import { Routes } from '@angular/router';

import { OrderDetailsListComponent } from './orderDetails-list/orderDetails-list.component';
import { OrderDetailsImportComponent } from './orderDetails-import/orderDetails-import.component';
import { OrderDetailsEditComponent } from './orderDetails-edit/orderDetails-edit.component';
import { OrderDetailsViewComponent } from './orderDetails-view/orderDetails-view.component';
import { OrderDetailsHomeComponent } from './orderDetails-home/orderDetails-home.component';

const routes: Routes = [
    { path: '', component: OrderDetailsListComponent },
    { path: 'home', component: OrderDetailsHomeComponent },
    { path: 'import', component: OrderDetailsImportComponent },
    { path: 'add', component: OrderDetailsEditComponent },
    { path: 'edit/:id', component: OrderDetailsEditComponent },
    { path: ':id', component: OrderDetailsViewComponent }
];

export default routes;
