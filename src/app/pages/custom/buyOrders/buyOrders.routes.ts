import { Routes } from '@angular/router';


import { BuyOrdersListComponent } from './buyOrders-list/buyOrders-list.component';
import { BuyOrdersImportComponent } from './buyOrders-import/buyOrders-import.component';
import { BuyOrdersEditComponent } from './buyOrders-edit/buyOrders-edit.component';
import { BuyOrdersViewComponent } from './buyOrders-view/buyOrders-view.component';
import { BuyOrdersHomeComponent } from './buyOrders-home/buyOrders-home.component';

const routes: Routes = [
    { path: '', component: BuyOrdersListComponent },
    { path: 'home', component: BuyOrdersHomeComponent },
    { path: 'import', component: BuyOrdersImportComponent },
    { path: 'add', component: BuyOrdersEditComponent },
    { path: 'edit/:id', component: BuyOrdersEditComponent },
    { path: ':id', component: BuyOrdersViewComponent }
];

export default routes;
