import { Routes } from '@angular/router';

import { OurVideosListComponent } from './ourVideos-list/ourVideos-list.component';
import { OurVideosImportComponent } from './ourVideos-import/ourVideos-import.component';
import { OurVideosEditComponent } from './ourVideos-edit/ourVideos-edit.component';
import { OurVideosViewComponent } from './ourVideos-view/ourVideos-view.component';
import { OurVideosHomeComponent } from './ourVideos-home/ourVideos-home.component';

const routes: Routes = [
    { path: '', component: OurVideosListComponent },
    { path: 'home', component: OurVideosHomeComponent },
    { path: 'import', component: OurVideosImportComponent },
    { path: 'add', component: OurVideosEditComponent },
    { path: 'edit/:id', component: OurVideosEditComponent },
    { path: ':id', component: OurVideosViewComponent }
];

export default routes;
