import { Routes } from '@angular/router';

import { CollectionsListComponent } from './collections-list/collections-list.component';
import { CollectionsImportComponent } from './collections-import/collections-import.component';
import { CollectionsEditComponent } from './collections-edit/collections-edit.component';
import { CollectionsViewComponent } from './collections-view/collections-view.component';
import { CollectionsHomeComponent } from './collections-home/collections-home.component';

const routes: Routes = [
    { path: '', component: CollectionsListComponent },
    { path: 'home', component: CollectionsHomeComponent },
    { path: 'import', component: CollectionsImportComponent },
    { path: 'add', component: CollectionsEditComponent },
    { path: 'edit/:id', component: CollectionsEditComponent },
    { path: ':id', component: CollectionsViewComponent }
];

export default routes;
