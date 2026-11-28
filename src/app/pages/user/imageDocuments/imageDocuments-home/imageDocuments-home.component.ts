import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ImageDocument } from '../../../../core/model';
import { ImageDocumentsService } from '../imageDocuments.service';
import { ImageDocumentsEditDialogComponent } from '../imageDocuments-edit/imageDocuments-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ImageDocumentsViewDialogComponent } from '../imageDocuments-view/imageDocuments-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ImageDocumentStore } from '../imageDocuments.store';
@Component({
    selector: 'app-imageDocuments-home',
    templateUrl: './imageDocuments-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class ImageDocumentsHomeComponent extends HomeComponent<ImageDocument> {
    typeName = 'imageDocument';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(ImageDocumentStore);
    imageDocumentsService = inject(ImageDocumentsService);
    override elementRef = inject(ElementRef);
    imageDocumentsData: ImageDocument[] = [];

    constructor() {
        super(inject(ImageDocumentsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.imageDocumentsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'imageDocuments';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? ImageDocumentsViewDialogComponent : ImageDocumentsEditDialogComponent;
    }

    getDialogHeaderText(item: ImageDocument, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit ImageDocument';
                break;
            case 'pop_add':
                headerText = 'Add new ImageDocument';
                break;
            case 'pop_view':
                headerText = 'View ImageDocument';
                break;
        }
        return headerText;
    }

}
