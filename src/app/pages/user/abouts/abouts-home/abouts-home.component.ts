import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { About } from '../../../../core/model';
import { AboutsService } from '../abouts.service';
import { AboutsEditDialogComponent } from '../abouts-edit/abouts-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { AboutsViewDialogComponent } from '../abouts-view/abouts-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { AboutStore } from '../abouts.store';
@Component({
    selector: 'app-abouts-home',
    templateUrl: './abouts-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class AboutsHomeComponent extends HomeComponent<About> {
    typeName = 'about';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(AboutStore);
    aboutsService = inject(AboutsService);
    override elementRef = inject(ElementRef);
    aboutsData: About[] = [];

    constructor() {
        super(inject(AboutsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.aboutsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'abouts';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? AboutsViewDialogComponent : AboutsEditDialogComponent;
    }

    getDialogHeaderText(item: About, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit About';
                break;
            case 'pop_add':
                headerText = 'Add new About';
                break;
            case 'pop_view':
                headerText = 'View About';
                break;
        }
        return headerText;
    }

}
