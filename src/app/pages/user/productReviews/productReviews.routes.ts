import { Routes } from '@angular/router';

import { ProductReviewsListComponent } from './productReviews-list/productReviews-list.component';
import { ProductReviewsImportComponent } from './productReviews-import/productReviews-import.component';
import { ProductReviewsEditComponent } from './productReviews-edit/productReviews-edit.component';
import { ProductReviewsViewComponent } from './productReviews-view/productReviews-view.component';
import { ProductReviewsHomeComponent } from './productReviews-home/productReviews-home.component';

const routes: Routes = [
    { path: '', component: ProductReviewsListComponent },
    { path: 'home', component: ProductReviewsHomeComponent },
    { path: 'import', component: ProductReviewsImportComponent },
    { path: 'add', component: ProductReviewsEditComponent },
    { path: 'edit/:id', component: ProductReviewsEditComponent },
    { path: ':id', component: ProductReviewsViewComponent }
];

export default routes;
