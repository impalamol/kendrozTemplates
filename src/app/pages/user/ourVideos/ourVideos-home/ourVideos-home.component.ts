import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OurVideo } from '../../../../core/model';
import { OurVideosService } from '../ourVideos.service';
import { OurVideosEditDialogComponent } from '../ourVideos-edit/ourVideos-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { OurVideosViewDialogComponent } from '../ourVideos-view/ourVideos-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { OurVideoStore } from '../ourVideos.store';
@Component({
    selector: 'app-ourVideos-home',
    templateUrl: './ourVideos-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class OurVideosHomeComponent extends HomeComponent<OurVideo> {
    typeName = 'ourVideo';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(OurVideoStore);
    ourVideosService = inject(OurVideosService);
    override elementRef = inject(ElementRef);
    ourVideosData: OurVideo[] = [];

    constructor() {
        super(inject(OurVideosService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.ourVideosData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'ourVideos';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? OurVideosViewDialogComponent : OurVideosEditDialogComponent;
    }

    getDialogHeaderText(item: OurVideo, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit OurVideo';
                break;
            case 'pop_add':
                headerText = 'Add new OurVideo';
                break;
            case 'pop_view':
                headerText = 'View OurVideo';
                break;
        }
        return headerText;
    }

}
