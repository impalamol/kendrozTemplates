import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TermCondition } from '../../../../core/model';
import { TermConditionsService } from '../termConditions.service';
import { TermConditionsEditDialogComponent } from '../termConditions-edit/termConditions-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { TermConditionsViewDialogComponent } from '../termConditions-view/termConditions-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { TermConditionStore } from '../termConditions.store';
@Component({
    selector: 'app-termConditions-home',
    templateUrl: './termConditions-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class TermConditionsHomeComponent extends HomeComponent<TermCondition> {
    typeName = 'termCondition';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(TermConditionStore);
    termConditionsService = inject(TermConditionsService);
    override elementRef = inject(ElementRef);
    termConditionsData: TermCondition[] = [];

    constructor() {
        super(inject(TermConditionsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.termConditionsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'termConditions';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? TermConditionsViewDialogComponent : TermConditionsEditDialogComponent;
    }

    getDialogHeaderText(item: TermCondition, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit TermCondition';
                break;
            case 'pop_add':
                headerText = 'Add new TermCondition';
                break;
            case 'pop_view':
                headerText = 'View TermCondition';
                break;
        }
        return headerText;
    }

}
