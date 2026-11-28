import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Configuration } from '../../../../core/model';
import { ConfigurationsService } from '../configurations.service';
import { ConfigurationsEditDialogComponent } from '../configurations-edit/configurations-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ConfigurationsViewDialogComponent } from '../configurations-view/configurations-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ConfigurationStore } from '../configurations.store';
@Component({
    selector: 'app-configurations-home',
    templateUrl: './configurations-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class ConfigurationsHomeComponent extends HomeComponent<Configuration> {
    typeName = 'configuration';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(ConfigurationStore);
    configurationsService = inject(ConfigurationsService);
    override elementRef = inject(ElementRef);
    configurationsData: Configuration[] = [];

    constructor() {
        super(inject(ConfigurationsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.configurationsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'configurations';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? ConfigurationsViewDialogComponent : ConfigurationsEditDialogComponent;
    }

    getDialogHeaderText(item: Configuration, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Configuration';
                break;
            case 'pop_add':
                headerText = 'Add new Configuration';
                break;
            case 'pop_view':
                headerText = 'View Configuration';
                break;
        }
        return headerText;
    }

}
