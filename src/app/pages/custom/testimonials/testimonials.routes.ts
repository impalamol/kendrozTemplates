import { Routes } from '@angular/router';

import { TestimonialsListComponent } from './testimonials-list/testimonials-list.component';
import { TestimonialsImportComponent } from './testimonials-import/testimonials-import.component';
import { TestimonialsEditComponent } from './testimonials-edit/testimonials-edit.component';
import { TestimonialsViewComponent } from './testimonials-view/testimonials-view.component';
import { TestimonialsHomeComponent } from './testimonials-home/testimonials-home.component';

const routes: Routes = [
    { path: '', component: TestimonialsListComponent },
    { path: 'home', component: TestimonialsHomeComponent },
    { path: 'import', component: TestimonialsImportComponent },
    { path: 'add', component: TestimonialsEditComponent },
    { path: 'edit/:id', component: TestimonialsEditComponent },
    { path: ':id', component: TestimonialsViewComponent }
];

export default routes;
