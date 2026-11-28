import { Routes } from '@angular/router';

import { NotificationsListComponent } from './notifications-list/notifications-list.component';
import { NotificationsImportComponent } from './notifications-import/notifications-import.component';
import { NotificationsEditComponent } from './notifications-edit/notifications-edit.component';
import { NotificationsViewComponent } from './notifications-view/notifications-view.component';
import { NotificationsHomeComponent } from './notifications-home/notifications-home.component';

const routes: Routes = [
    { path: '', component: NotificationsListComponent },
    { path: 'home', component: NotificationsHomeComponent },
    { path: 'import', component: NotificationsImportComponent },
    { path: 'add', component: NotificationsEditComponent },
    { path: 'edit/:id', component: NotificationsEditComponent },
    { path: ':id', component: NotificationsViewComponent }
];

export default routes;
