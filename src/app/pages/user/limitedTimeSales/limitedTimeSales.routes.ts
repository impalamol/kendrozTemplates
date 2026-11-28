import { Routes } from '@angular/router';

import { LimitedTimeSalesListComponent } from './limitedTimeSales-list/limitedTimeSales-list.component';
import { LimitedTimeSalesImportComponent } from './limitedTimeSales-import/limitedTimeSales-import.component';
import { LimitedTimeSalesEditComponent } from './limitedTimeSales-edit/limitedTimeSales-edit.component';
import { LimitedTimeSalesViewComponent } from './limitedTimeSales-view/limitedTimeSales-view.component';
import { LimitedTimeSalesHomeComponent } from './limitedTimeSales-home/limitedTimeSales-home.component';

const routes: Routes = [
    { path: '', component: LimitedTimeSalesListComponent },
    { path: 'home', component: LimitedTimeSalesHomeComponent },
    { path: 'import', component: LimitedTimeSalesImportComponent },
    { path: 'add', component: LimitedTimeSalesEditComponent },
    { path: 'edit/:id', component: LimitedTimeSalesEditComponent },
    { path: ':id', component: LimitedTimeSalesViewComponent }
];

export default routes;
