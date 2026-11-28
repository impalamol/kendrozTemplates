import { Routes } from '@angular/router';

import { BrandsListComponent } from './brands-list/brands-list.component';
import { BrandsImportComponent } from './brands-import/brands-import.component';
import { BrandsEditComponent } from './brands-edit/brands-edit.component';
import { BrandsViewComponent } from './brands-view/brands-view.component';
import { BrandsHomeComponent } from './brands-home/brands-home.component';

const routes: Routes = [
    { path: '', component: BrandsListComponent },
    { path: 'home', component: BrandsHomeComponent },
    { path: 'import', component: BrandsImportComponent },
    { path: 'add', component: BrandsEditComponent },
    { path: 'edit/:id', component: BrandsEditComponent },
    { path: ':id', component: BrandsViewComponent }
];

export default routes;
