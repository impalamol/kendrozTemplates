import { Routes } from '@angular/router';

import { VendorConfigurationsListComponent } from './vendorConfigurations-list/vendorConfigurations-list.component';
import { VendorConfigurationsImportComponent } from './vendorConfigurations-import/vendorConfigurations-import.component';
import { VendorConfigurationsEditComponent } from './vendorConfigurations-edit/vendorConfigurations-edit.component';
import { VendorConfigurationsViewComponent } from './vendorConfigurations-view/vendorConfigurations-view.component';
import { VendorConfigurationsHomeComponent } from './vendorConfigurations-home/vendorConfigurations-home.component';

const routes: Routes = [
    { path: '', component: VendorConfigurationsListComponent },
    { path: 'home', component: VendorConfigurationsHomeComponent },
    { path: 'import', component: VendorConfigurationsImportComponent },
    { path: 'add', component: VendorConfigurationsEditComponent },
    { path: 'edit/:id', component: VendorConfigurationsEditComponent },
    { path: ':id', component: VendorConfigurationsViewComponent }
];

export default routes;
