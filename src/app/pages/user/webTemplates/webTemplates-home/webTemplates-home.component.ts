import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { WebTemplate } from '../../../../core/model';
import { WebTemplatesService } from '../webTemplates.service';
import { WebTemplatesEditDialogComponent } from '../webTemplates-edit/webTemplates-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { WebTemplatesViewDialogComponent } from '../webTemplates-view/webTemplates-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { WebTemplateStore } from '../webTemplates.store';
@Component({
    selector: 'app-webTemplates-home',
    templateUrl: './webTemplates-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class WebTemplatesHomeComponent extends HomeComponent<WebTemplate> {
    typeName = 'webTemplate';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(WebTemplateStore);
    webTemplatesService = inject(WebTemplatesService);
    override elementRef = inject(ElementRef);
    webTemplatesData: WebTemplate[] = [];

    constructor() {
        super(inject(WebTemplatesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.webTemplatesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'webTemplates';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? WebTemplatesViewDialogComponent : WebTemplatesEditDialogComponent;
    }

    getDialogHeaderText(item: WebTemplate, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit WebTemplate';
                break;
            case 'pop_add':
                headerText = 'Add new WebTemplate';
                break;
            case 'pop_view':
                headerText = 'View WebTemplate';
                break;
        }
        return headerText;
    }

}
