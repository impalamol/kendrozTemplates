import { Routes } from '@angular/router';

import { BrandsListComponent } from './brands-list/brands-list.component';
// The edit/view/home/import screens aren't customer-facing (no page links to them) and have no
// customer-facing design yet, so they're reused as-is from the admin scaffold rather than duplicated.
import { BrandsImportComponent } from '../../user/brands/brands-import/brands-import.component';
import { BrandsEditComponent } from '../../user/brands/brands-edit/brands-edit.component';
import { BrandsViewComponent } from '../../user/brands/brands-view/brands-view.component';
import { BrandsHomeComponent } from '../../user/brands/brands-home/brands-home.component';

const routes: Routes = [
    { path: '', component: BrandsListComponent },
    { path: 'home', component: BrandsHomeComponent },
    { path: 'import', component: BrandsImportComponent },
    { path: 'add', component: BrandsEditComponent },
    { path: 'edit/:id', component: BrandsEditComponent },
    { path: ':id', component: BrandsViewComponent }
];

export default routes;
