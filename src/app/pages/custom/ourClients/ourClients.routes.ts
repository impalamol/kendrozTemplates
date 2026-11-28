import { Routes } from '@angular/router';


import { OurClientsListComponent } from './ourClients-list/ourClients-list.component';
import { OurClientsImportComponent } from './ourClients-import/ourClients-import.component';
import { OurClientsEditComponent } from './ourClients-edit/ourClients-edit.component';
import { OurClientsViewComponent } from './ourClients-view/ourClients-view.component';
import { OurClientsHomeComponent } from './ourClients-home/ourClients-home.component';

const routes: Routes = [
    { path: '', component: OurClientsListComponent },
    { path: 'home', component: OurClientsHomeComponent },
    { path: 'import', component: OurClientsImportComponent },
    { path: 'add', component: OurClientsEditComponent },
    { path: 'edit/:id', component: OurClientsEditComponent },
    { path: ':id', component: OurClientsViewComponent }
];

export default routes;
