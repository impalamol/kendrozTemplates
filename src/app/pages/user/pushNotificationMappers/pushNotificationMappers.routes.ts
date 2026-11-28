import { Routes } from '@angular/router';

import { PushNotificationMappersListComponent } from './pushNotificationMappers-list/pushNotificationMappers-list.component';
import { PushNotificationMappersImportComponent } from './pushNotificationMappers-import/pushNotificationMappers-import.component';
import { PushNotificationMappersEditComponent } from './pushNotificationMappers-edit/pushNotificationMappers-edit.component';
import { PushNotificationMappersViewComponent } from './pushNotificationMappers-view/pushNotificationMappers-view.component';
import { PushNotificationMappersHomeComponent } from './pushNotificationMappers-home/pushNotificationMappers-home.component';

const routes: Routes = [
    { path: '', component: PushNotificationMappersListComponent },
    { path: 'home', component: PushNotificationMappersHomeComponent },
    { path: 'import', component: PushNotificationMappersImportComponent },
    { path: 'add', component: PushNotificationMappersEditComponent },
    { path: 'edit/:id', component: PushNotificationMappersEditComponent },
    { path: ':id', component: PushNotificationMappersViewComponent }
];

export default routes;
