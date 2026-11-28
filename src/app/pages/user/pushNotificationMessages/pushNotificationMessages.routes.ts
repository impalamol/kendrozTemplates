import { Routes } from '@angular/router';

import { PushNotificationMessagesListComponent } from './pushNotificationMessages-list/pushNotificationMessages-list.component';
import { PushNotificationMessagesImportComponent } from './pushNotificationMessages-import/pushNotificationMessages-import.component';
import { PushNotificationMessagesEditComponent } from './pushNotificationMessages-edit/pushNotificationMessages-edit.component';
import { PushNotificationMessagesViewComponent } from './pushNotificationMessages-view/pushNotificationMessages-view.component';
import { PushNotificationMessagesHomeComponent } from './pushNotificationMessages-home/pushNotificationMessages-home.component';

const routes: Routes = [
    { path: '', component: PushNotificationMessagesListComponent },
    { path: 'home', component: PushNotificationMessagesHomeComponent },
    { path: 'import', component: PushNotificationMessagesImportComponent },
    { path: 'add', component: PushNotificationMessagesEditComponent },
    { path: 'edit/:id', component: PushNotificationMessagesEditComponent },
    { path: ':id', component: PushNotificationMessagesViewComponent }
];

export default routes;
