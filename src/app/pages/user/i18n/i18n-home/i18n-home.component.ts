import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { I18n } from '../../../../core/model';
import { I18nService } from '../i18n.service';
import { I18nEditDialogComponent } from '../i18n-edit/i18n-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { I18nViewDialogComponent } from '../i18n-view/i18n-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { I18nStore } from '../i18n.store';
@Component({
    selector: 'app-i18n-home',
    templateUrl: './i18n-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class I18nHomeComponent extends HomeComponent<I18n> {
    typeName = 'i18n';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(I18nStore);
    i18nService = inject(I18nService);
    override elementRef = inject(ElementRef);
    i18nData: I18n[] = [];

    constructor() {
        super(inject(I18nService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.i18nData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'i18n';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? I18nViewDialogComponent : I18nEditDialogComponent;
    }

    getDialogHeaderText(item: I18n, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppI18n';
                break;
            case 'pop_add':
                headerText = 'Add new AppI18n';
                break;
            case 'pop_view':
                headerText = 'View AppI18n';
                break;
        }
        return headerText;
    }

}
