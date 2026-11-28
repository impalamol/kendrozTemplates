import { Routes } from '@angular/router';

import { FaqsListComponent } from './faqs-list/faqs-list.component';
import { FaqsImportComponent } from './faqs-import/faqs-import.component';
import { FaqsEditComponent } from './faqs-edit/faqs-edit.component';
import { FaqsViewComponent } from './faqs-view/faqs-view.component';
import { FaqsHomeComponent } from './faqs-home/faqs-home.component';

const routes: Routes = [
    { path: '', component: FaqsListComponent },
    { path: 'home', component: FaqsHomeComponent },
    { path: 'import', component: FaqsImportComponent },
    { path: 'add', component: FaqsEditComponent },
    { path: 'edit/:id', component: FaqsEditComponent },
    { path: ':id', component: FaqsViewComponent }
];

export default routes;
