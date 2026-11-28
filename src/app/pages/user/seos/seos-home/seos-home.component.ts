import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Seo } from '../../../../core/model';
import { SeosService } from '../seos.service';
import { SeosEditDialogComponent } from '../seos-edit/seos-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SeosViewDialogComponent } from '../seos-view/seos-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { SeoStore } from '../seos.store';
@Component({
    selector: 'app-seos-home',
    templateUrl: './seos-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class SeosHomeComponent extends HomeComponent<Seo> {
    typeName = 'seo';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(SeoStore);
    seosService = inject(SeosService);
    override elementRef = inject(ElementRef);
    seosData: Seo[] = [];

    constructor() {
        super(inject(SeosService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.seosData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'seos';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? SeosViewDialogComponent : SeosEditDialogComponent;
    }

    getDialogHeaderText(item: Seo, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Seo';
                break;
            case 'pop_add':
                headerText = 'Add new Seo';
                break;
            case 'pop_view':
                headerText = 'View Seo';
                break;
        }
        return headerText;
    }

}
