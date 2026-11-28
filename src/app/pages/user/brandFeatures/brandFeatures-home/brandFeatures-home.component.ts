import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BrandFeature } from '../../../../core/model';
import { BrandFeaturesService } from '../brandFeatures.service';
import { BrandFeaturesEditDialogComponent } from '../brandFeatures-edit/brandFeatures-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { BrandFeaturesViewDialogComponent } from '../brandFeatures-view/brandFeatures-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { BrandFeatureStore } from '../brandFeatures.store';
@Component({
    selector: 'app-brandFeatures-home',
    templateUrl: './brandFeatures-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class BrandFeaturesHomeComponent extends HomeComponent<BrandFeature> {
    typeName = 'brandFeature';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(BrandFeatureStore);
    brandFeaturesService = inject(BrandFeaturesService);
    override elementRef = inject(ElementRef);
    brandFeaturesData: BrandFeature[] = [];

    constructor() {
        super(inject(BrandFeaturesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.brandFeaturesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'brandFeatures';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? BrandFeaturesViewDialogComponent : BrandFeaturesEditDialogComponent;
    }

    getDialogHeaderText(item: BrandFeature, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit BrandFeature';
                break;
            case 'pop_add':
                headerText = 'Add new BrandFeature';
                break;
            case 'pop_view':
                headerText = 'View BrandFeature';
                break;
        }
        return headerText;
    }

}
