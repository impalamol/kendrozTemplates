import { Routes } from '@angular/router';

import { WebTemplatesListComponent } from './webTemplates-list/webTemplates-list.component';
import { WebTemplatesImportComponent } from './webTemplates-import/webTemplates-import.component';
import { WebTemplatesEditComponent } from './webTemplates-edit/webTemplates-edit.component';
import { WebTemplatesViewComponent } from './webTemplates-view/webTemplates-view.component';
import { WebTemplatesHomeComponent } from './webTemplates-home/webTemplates-home.component';

const routes: Routes = [
    { path: '', component: WebTemplatesListComponent },
    { path: 'home', component: WebTemplatesHomeComponent },
    { path: 'import', component: WebTemplatesImportComponent },
    { path: 'add', component: WebTemplatesEditComponent },
    { path: 'edit/:id', component: WebTemplatesEditComponent },
    { path: ':id', component: WebTemplatesViewComponent }
];

export default routes;
