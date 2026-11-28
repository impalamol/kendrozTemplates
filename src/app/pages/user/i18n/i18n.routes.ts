import { Routes } from '@angular/router';

import { I18nListComponent } from './i18n-list/i18n-list.component';
import { I18nImportComponent } from './i18n-import/i18n-import.component';
import { I18nEditComponent } from './i18n-edit/i18n-edit.component';
import { I18nViewComponent } from './i18n-view/i18n-view.component';
import { I18nHomeComponent } from './i18n-home/i18n-home.component';

const routes: Routes = [
    { path: '', component: I18nListComponent },
    { path: 'home', component: I18nHomeComponent },
    { path: 'import', component: I18nImportComponent },
    { path: 'add', component: I18nEditComponent },
    { path: 'edit/:id', component: I18nEditComponent },
    { path: ':id', component: I18nViewComponent }
];

export default routes;
