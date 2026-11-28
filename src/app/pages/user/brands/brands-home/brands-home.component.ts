import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Brand } from '../../../../core/model';
import { BrandsService } from '../brands.service';
import { BrandsEditDialogComponent } from '../brands-edit/brands-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { BrandsViewDialogComponent } from '../brands-view/brands-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { BrandStore } from '../brands.store';
@Component({
    selector: 'app-brands-home',
    templateUrl: './brands-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class BrandsHomeComponent extends HomeComponent<Brand> {
    typeName = 'brand';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(BrandStore);
    brandsService = inject(BrandsService);
    override elementRef = inject(ElementRef);
    brandsData: Brand[] = [];

    constructor() {
        super(inject(BrandsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.brandsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'brands';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? BrandsViewDialogComponent : BrandsEditDialogComponent;
    }

    getDialogHeaderText(item: Brand, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Brand';
                break;
            case 'pop_add':
                headerText = 'Add new Brand';
                break;
            case 'pop_view':
                headerText = 'View Brand';
                break;
        }
        return headerText;
    }

}
