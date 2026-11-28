import { Routes } from '@angular/router';

import { BrandFeaturesListComponent } from './brandFeatures-list/brandFeatures-list.component';
import { BrandFeaturesImportComponent } from './brandFeatures-import/brandFeatures-import.component';
import { BrandFeaturesEditComponent } from './brandFeatures-edit/brandFeatures-edit.component';
import { BrandFeaturesViewComponent } from './brandFeatures-view/brandFeatures-view.component';
import { BrandFeaturesHomeComponent } from './brandFeatures-home/brandFeatures-home.component';

const routes: Routes = [
    { path: '', component: BrandFeaturesListComponent },
    { path: 'home', component: BrandFeaturesHomeComponent },
    { path: 'import', component: BrandFeaturesImportComponent },
    { path: 'add', component: BrandFeaturesEditComponent },
    { path: 'edit/:id', component: BrandFeaturesEditComponent },
    { path: ':id', component: BrandFeaturesViewComponent }
];

export default routes;
