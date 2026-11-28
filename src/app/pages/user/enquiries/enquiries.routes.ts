import { Routes } from '@angular/router';

import { EnquiriesListComponent } from './enquiries-list/enquiries-list.component';
import { EnquiriesImportComponent } from './enquiries-import/enquiries-import.component';
import { EnquiriesEditComponent } from './enquiries-edit/enquiries-edit.component';
import { EnquiriesViewComponent } from './enquiries-view/enquiries-view.component';
import { EnquiriesHomeComponent } from './enquiries-home/enquiries-home.component';

const routes: Routes = [
    { path: '', component: EnquiriesListComponent },
    { path: 'home', component: EnquiriesHomeComponent },
    { path: 'import', component: EnquiriesImportComponent },
    { path: 'add', component: EnquiriesEditComponent },
    { path: 'edit/:id', component: EnquiriesEditComponent },
    { path: ':id', component: EnquiriesViewComponent }
];

export default routes;
