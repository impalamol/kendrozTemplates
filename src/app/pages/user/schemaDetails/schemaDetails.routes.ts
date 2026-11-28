import { Routes } from '@angular/router';

import { SchemaDetailsListComponent } from './schemaDetails-list/schemaDetails-list.component';
import { SchemaDetailsImportComponent } from './schemaDetails-import/schemaDetails-import.component';
import { SchemaDetailsEditComponent } from './schemaDetails-edit/schemaDetails-edit.component';
import { SchemaDetailsViewComponent } from './schemaDetails-view/schemaDetails-view.component';
import { SchemaDetailsHomeComponent } from './schemaDetails-home/schemaDetails-home.component';

const routes: Routes = [
    { path: '', component: SchemaDetailsListComponent },
    { path: 'home', component: SchemaDetailsHomeComponent },
    { path: 'import', component: SchemaDetailsImportComponent },
    { path: 'add', component: SchemaDetailsEditComponent },
    { path: 'edit/:id', component: SchemaDetailsEditComponent },
    { path: ':id', component: SchemaDetailsViewComponent }
];

export default routes;
