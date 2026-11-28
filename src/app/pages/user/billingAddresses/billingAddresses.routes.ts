import { Routes } from '@angular/router';

import { BillingAddressesListComponent } from './billingAddresses-list/billingAddresses-list.component';
import { BillingAddressesImportComponent } from './billingAddresses-import/billingAddresses-import.component';
import { BillingAddressesEditComponent } from './billingAddresses-edit/billingAddresses-edit.component';
import { BillingAddressesViewComponent } from './billingAddresses-view/billingAddresses-view.component';
import { BillingAddressesHomeComponent } from './billingAddresses-home/billingAddresses-home.component';

const routes: Routes = [
    { path: '', component: BillingAddressesListComponent },
    { path: 'home', component: BillingAddressesHomeComponent },
    { path: 'import', component: BillingAddressesImportComponent },
    { path: 'add', component: BillingAddressesEditComponent },
    { path: 'edit/:id', component: BillingAddressesEditComponent },
    { path: ':id', component: BillingAddressesViewComponent }
];

export default routes;
