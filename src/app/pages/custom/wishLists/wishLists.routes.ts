import { Routes } from '@angular/router';


import { WishListsListComponent } from './wishLists-list/wishLists-list.component';
import { WishListsImportComponent } from './wishLists-import/wishLists-import.component';
import { WishListsEditComponent } from './wishLists-edit/wishLists-edit.component';
import { WishListsViewComponent } from './wishLists-view/wishLists-view.component';
import { WishListsHomeComponent } from './wishLists-home/wishLists-home.component';

const routes: Routes = [
    { path: '', component: WishListsListComponent },
    { path: 'home', component: WishListsHomeComponent },
    { path: 'import', component: WishListsImportComponent },
    { path: 'add', component: WishListsEditComponent },
    { path: 'edit/:id', component: WishListsEditComponent },
    { path: ':id', component: WishListsViewComponent }
];

export default routes;
