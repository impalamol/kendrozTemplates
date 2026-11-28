import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SchemaDetail } from '../../../../core/model';
import { SchemaDetailsService } from '../schemaDetails.service';
import { SchemaDetailsEditDialogComponent } from '../schemaDetails-edit/schemaDetails-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SchemaDetailsViewDialogComponent } from '../schemaDetails-view/schemaDetails-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { SchemaDetailStore } from '../schemaDetails.store';
@Component({
    selector: 'app-schemaDetails-home',
    templateUrl: './schemaDetails-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class SchemaDetailsHomeComponent extends HomeComponent<SchemaDetail> {
    typeName = 'schemaDetail';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(SchemaDetailStore);
    schemaDetailsService = inject(SchemaDetailsService);
    override elementRef = inject(ElementRef);
    schemaDetailsData: SchemaDetail[] = [];

    constructor() {
        super(inject(SchemaDetailsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.schemaDetailsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'schemaDetails';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? SchemaDetailsViewDialogComponent : SchemaDetailsEditDialogComponent;
    }

    getDialogHeaderText(item: SchemaDetail, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit SchemaDetail';
                break;
            case 'pop_add':
                headerText = 'Add new SchemaDetail';
                break;
            case 'pop_view':
                headerText = 'View SchemaDetail';
                break;
        }
        return headerText;
    }

}
