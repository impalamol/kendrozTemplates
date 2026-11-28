import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LimitedTimeSale } from '../../../../core/model';
import { LimitedTimeSalesService } from '../limitedTimeSales.service';
import { LimitedTimeSalesEditDialogComponent } from '../limitedTimeSales-edit/limitedTimeSales-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { LimitedTimeSalesViewDialogComponent } from '../limitedTimeSales-view/limitedTimeSales-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { LimitedTimeSaleStore } from '../limitedTimeSales.store';
@Component({
    selector: 'app-limitedTimeSales-home',
    templateUrl: './limitedTimeSales-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class LimitedTimeSalesHomeComponent extends HomeComponent<LimitedTimeSale> {
    typeName = 'limitedTimeSale';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(LimitedTimeSaleStore);
    limitedTimeSalesService = inject(LimitedTimeSalesService);
    override elementRef = inject(ElementRef);
    limitedTimeSalesData: LimitedTimeSale[] = [];

    constructor() {
        super(inject(LimitedTimeSalesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.limitedTimeSalesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'limitedTimeSales';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? LimitedTimeSalesViewDialogComponent : LimitedTimeSalesEditDialogComponent;
    }

    getDialogHeaderText(item: LimitedTimeSale, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit LimitedTimeSale';
                break;
            case 'pop_add':
                headerText = 'Add new LimitedTimeSale';
                break;
            case 'pop_view':
                headerText = 'View LimitedTimeSale';
                break;
        }
        return headerText;
    }

}
