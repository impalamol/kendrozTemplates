import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ImportData } from '../../../../core/model';
import { ImportDatasService } from '../importDatas.service';
import { ImportDatasEditDialogComponent } from '../importDatas-edit/importDatas-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { ImportDatasViewDialogComponent } from '../importDatas-view/importDatas-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { ImportDataStore } from '../importDatas.store';
@Component({
    selector: 'app-importDatas-home',
    templateUrl: './importDatas-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class ImportDatasHomeComponent extends HomeComponent<ImportData> {
    typeName = 'importData';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(ImportDataStore);
    importDatasService = inject(ImportDatasService);
    override elementRef = inject(ElementRef);
    importDatasData: ImportData[] = [];

    constructor() {
        super(inject(ImportDatasService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.importDatasData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'importDatas';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? ImportDatasViewDialogComponent : ImportDatasEditDialogComponent;
    }

    getDialogHeaderText(item: ImportData, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppImportData';
                break;
            case 'pop_add':
                headerText = 'Add new AppImportData';
                break;
            case 'pop_view':
                headerText = 'View AppImportData';
                break;
        }
        return headerText;
    }

}
