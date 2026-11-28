import { Routes } from '@angular/router';

import { VendorConfigurationDesignsListComponent } from './vendorConfigurationDesigns-list/vendorConfigurationDesigns-list.component';
import { VendorConfigurationDesignsImportComponent } from './vendorConfigurationDesigns-import/vendorConfigurationDesigns-import.component';
import { VendorConfigurationDesignsEditComponent } from './vendorConfigurationDesigns-edit/vendorConfigurationDesigns-edit.component';
import { VendorConfigurationDesignsViewComponent } from './vendorConfigurationDesigns-view/vendorConfigurationDesigns-view.component';
import { VendorConfigurationDesignsHomeComponent } from './vendorConfigurationDesigns-home/vendorConfigurationDesigns-home.component';

const routes: Routes = [
    { path: '', component: VendorConfigurationDesignsListComponent },
    { path: 'home', component: VendorConfigurationDesignsHomeComponent },
    { path: 'import', component: VendorConfigurationDesignsImportComponent },
    { path: 'add', component: VendorConfigurationDesignsEditComponent },
    { path: 'edit/:id', component: VendorConfigurationDesignsEditComponent },
    { path: ':id', component: VendorConfigurationDesignsViewComponent }
];

export default routes;
