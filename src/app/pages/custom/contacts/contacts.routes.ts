import { Routes } from '@angular/router';


import { ContactsListComponent } from './contacts-list/contacts-list.component';
import { ContactsImportComponent } from './contacts-import/contacts-import.component';
import { ContactsEditComponent } from './contacts-edit/contacts-edit.component';
import { ContactsViewComponent } from './contacts-view/contacts-view.component';
import { ContactsHomeComponent } from './contacts-home/contacts-home.component';

const routes: Routes = [
    { path: '', component: ContactsListComponent },
    // { path: 'home', component: ContactsHomeComponent },
    // { path: 'import', component: ContactsImportComponent },
    // { path: 'add', component: ContactsEditComponent },
    // { path: 'edit/:id', component: ContactsEditComponent },
    // { path: ':id', component: ContactsViewComponent }
];

export default routes;
