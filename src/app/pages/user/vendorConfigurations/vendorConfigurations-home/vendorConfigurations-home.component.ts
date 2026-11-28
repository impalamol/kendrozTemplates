import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { VendorConfiguration } from '../../../../core/model';
import { VendorConfigurationsService } from '../vendorConfigurations.service';
import { VendorConfigurationsEditDialogComponent } from '../vendorConfigurations-edit/vendorConfigurations-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { VendorConfigurationsViewDialogComponent } from '../vendorConfigurations-view/vendorConfigurations-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { VendorConfigurationStore } from '../vendorConfigurations.store';
@Component({
    selector: 'app-vendorConfigurations-home',
    templateUrl: './vendorConfigurations-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class VendorConfigurationsHomeComponent extends HomeComponent<VendorConfiguration> {
    typeName = 'vendorConfiguration';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(VendorConfigurationStore);
    vendorConfigurationsService = inject(VendorConfigurationsService);
    override elementRef = inject(ElementRef);
    vendorConfigurationsData: VendorConfiguration[] = [];

    constructor() {
        super(inject(VendorConfigurationsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.vendorConfigurationsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'vendorConfigurations';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? VendorConfigurationsViewDialogComponent : VendorConfigurationsEditDialogComponent;
    }

    getDialogHeaderText(item: VendorConfiguration, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit VendorConfiguration';
                break;
            case 'pop_add':
                headerText = 'Add new VendorConfiguration';
                break;
            case 'pop_view':
                headerText = 'View VendorConfiguration';
                break;
        }
        return headerText;
    }

}
