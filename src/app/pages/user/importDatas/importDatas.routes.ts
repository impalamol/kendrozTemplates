import { Routes } from '@angular/router';

import { ImportDatasListComponent } from './importDatas-list/importDatas-list.component';
import { ImportDatasImportComponent } from './importDatas-import/importDatas-import.component';
import { ImportDatasEditComponent } from './importDatas-edit/importDatas-edit.component';
import { ImportDatasViewComponent } from './importDatas-view/importDatas-view.component';
import { ImportDatasHomeComponent } from './importDatas-home/importDatas-home.component';

const routes: Routes = [
    { path: '', component: ImportDatasListComponent },
    { path: 'home', component: ImportDatasHomeComponent },
    { path: 'import', component: ImportDatasImportComponent },
    { path: 'add', component: ImportDatasEditComponent },
    { path: 'edit/:id', component: ImportDatasEditComponent },
    { path: ':id', component: ImportDatasViewComponent }
];

export default routes;
