import { Component, HostListener,inject,effect,ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { I18n } from '../../../../core/model';
import { I18nService } from '../i18n.service';
import { I18nStore } from '../i18n.store';
import { I18nEditDialogComponent } from '../i18n-edit/i18n-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { I18nViewDialogComponent } from '../i18n-view/i18n-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-i18n-list',
    standalone:true,
    imports: [SharedModule],
    templateUrl: './i18n-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class I18nListComponent extends ListComponent<I18n> {
    typeName = 'i18n';
    readonly store = inject(I18nStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public i18nService: I18nService) {
        super(i18nService,elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_i18n_list';

        //<<columns-list>>

        this.currentRoute = 'i18n';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? I18nViewDialogComponent : I18nEditDialogComponent;
        return I18nViewDialogComponent;
    }
    goto(url: any) {
        this.helperService.routeNavigate(url);
      }
    getDialogHeaderText(item: I18n, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit I18n';
                break;
            case 'pop_add':
                headerText = 'Add new I18n';
                break;
            case 'pop_view':
                headerText = 'View I18n';
                break;
        }
        return headerText;
    }
}