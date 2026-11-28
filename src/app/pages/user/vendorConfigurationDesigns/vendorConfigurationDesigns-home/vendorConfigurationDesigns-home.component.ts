import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { VendorConfigurationDesign } from '../../../../core/model';
import { VendorConfigurationDesignsService } from '../vendorConfigurationDesigns.service';
import { VendorConfigurationDesignsEditDialogComponent } from '../vendorConfigurationDesigns-edit/vendorConfigurationDesigns-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { VendorConfigurationDesignsViewDialogComponent } from '../vendorConfigurationDesigns-view/vendorConfigurationDesigns-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { VendorConfigurationDesignStore } from '../vendorConfigurationDesigns.store';
@Component({
    selector: 'app-vendorConfigurationDesigns-home',
    templateUrl: './vendorConfigurationDesigns-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class VendorConfigurationDesignsHomeComponent extends HomeComponent<VendorConfigurationDesign> {
    typeName = 'vendorConfigurationDesign';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(VendorConfigurationDesignStore);
    vendorConfigurationDesignsService = inject(VendorConfigurationDesignsService);
    override elementRef = inject(ElementRef);
    vendorConfigurationDesignsData: VendorConfigurationDesign[] = [];

    constructor() {
        super(inject(VendorConfigurationDesignsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.vendorConfigurationDesignsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'vendorConfigurationDesigns';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? VendorConfigurationDesignsViewDialogComponent : VendorConfigurationDesignsEditDialogComponent;
    }

    getDialogHeaderText(item: VendorConfigurationDesign, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit VendorConfigurationDesign';
                break;
            case 'pop_add':
                headerText = 'Add new VendorConfigurationDesign';
                break;
            case 'pop_view':
                headerText = 'View VendorConfigurationDesign';
                break;
        }
        return headerText;
    }

}
