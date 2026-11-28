import { Routes } from '@angular/router';


import { BannersListComponent } from './banners-list/banners-list.component';
import { BannersImportComponent } from './banners-import/banners-import.component';
import { BannersEditComponent } from './banners-edit/banners-edit.component';
import { BannersViewComponent } from './banners-view/banners-view.component';
import { BannersHomeComponent } from './banners-home/banners-home.component';

const routes: Routes = [
    { path: '', component: BannersListComponent },
    { path: 'home', component: BannersHomeComponent },
    { path: 'import', component: BannersImportComponent },
    { path: 'add', component: BannersEditComponent },
    { path: 'edit/:id', component: BannersEditComponent },
    { path: ':id', component: BannersViewComponent }
];

export default routes;
