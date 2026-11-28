import { Routes } from '@angular/router';

import { SubscribersListComponent } from './subscribers-list/subscribers-list.component';
import { SubscribersImportComponent } from './subscribers-import/subscribers-import.component';
import { SubscribersEditComponent } from './subscribers-edit/subscribers-edit.component';
import { SubscribersViewComponent } from './subscribers-view/subscribers-view.component';
import { SubscribersHomeComponent } from './subscribers-home/subscribers-home.component';

const routes: Routes = [
    { path: '', component: SubscribersListComponent },
    { path: 'home', component: SubscribersHomeComponent },
    { path: 'import', component: SubscribersImportComponent },
    { path: 'add', component: SubscribersEditComponent },
    { path: 'edit/:id', component: SubscribersEditComponent },
    { path: ':id', component: SubscribersViewComponent }
];

export default routes;
