import { Routes } from '@angular/router';

import { ImageDocumentsListComponent } from './imageDocuments-list/imageDocuments-list.component';
import { ImageDocumentsImportComponent } from './imageDocuments-import/imageDocuments-import.component';
import { ImageDocumentsEditComponent } from './imageDocuments-edit/imageDocuments-edit.component';
import { ImageDocumentsViewComponent } from './imageDocuments-view/imageDocuments-view.component';
import { ImageDocumentsHomeComponent } from './imageDocuments-home/imageDocuments-home.component';

const routes: Routes = [
    { path: '', component: ImageDocumentsListComponent },
    { path: 'home', component: ImageDocumentsHomeComponent },
    { path: 'import', component: ImageDocumentsImportComponent },
    { path: 'add', component: ImageDocumentsEditComponent },
    { path: 'edit/:id', component: ImageDocumentsEditComponent },
    { path: ':id', component: ImageDocumentsViewComponent }
];

export default routes;
