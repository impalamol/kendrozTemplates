import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Gallery } from '../../../../core/model';
import { GalleriesService } from '../galleries.service';
import { GalleriesEditDialogComponent } from '../galleries-edit/galleries-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { GalleriesViewDialogComponent } from '../galleries-view/galleries-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { GalleryStore } from '../galleries.store';
@Component({
    selector: 'app-galleries-home',
    templateUrl: './galleries-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class GalleriesHomeComponent extends HomeComponent<Gallery> {
    typeName = 'gallery';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(GalleryStore);
    galleriesService = inject(GalleriesService);
    override elementRef = inject(ElementRef);
    galleriesData: Gallery[] = [];

    constructor() {
        super(inject(GalleriesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.galleriesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'galleries';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? GalleriesViewDialogComponent : GalleriesEditDialogComponent;
    }

    getDialogHeaderText(item: Gallery, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Gallery';
                break;
            case 'pop_add':
                headerText = 'Add new Gallery';
                break;
            case 'pop_view':
                headerText = 'View Gallery';
                break;
        }
        return headerText;
    }

}
