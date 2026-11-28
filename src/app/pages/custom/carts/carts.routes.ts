import { Routes } from '@angular/router';


import { CartsListComponent } from './carts-list/carts-list.component';
import { CartsImportComponent } from './carts-import/carts-import.component';
import { CartsEditComponent } from './carts-edit/carts-edit.component';
import { CartsViewComponent } from './carts-view/carts-view.component';
import { CartsHomeComponent } from './carts-home/carts-home.component';

const routes: Routes = [
    { path: '', component: CartsListComponent },
    { path: 'home', component: CartsHomeComponent },
    { path: 'import', component: CartsImportComponent },
    { path: 'add', component: CartsEditComponent },
    { path: 'edit/:id', component: CartsEditComponent },
    { path: ':id', component: CartsViewComponent }
];

export default routes;
