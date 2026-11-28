import { Component, ElementRef,inject, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AppUser } from '../../../../core/model';
import { AppUsersService } from '../appUsers.service';
import { AppUsersEditDialogComponent } from '../appUsers-edit/appUsers-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { AppUsersViewDialogComponent } from '../appUsers-view/appUsers-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { AppUserStore } from '../appUsers.store';
@Component({
    selector: 'app-appUsers-home',
    templateUrl: './appUsers-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})

export class AppUsersHomeComponent extends HomeComponent<AppUser> {
    typeName = 'appUser';
    htmlHeaderData: any = {};
    readonly store = inject(AppUserStore);
    constructor(public override dialogService: DialogService,
        public router: Router, public override confirmationService: ConfirmationService,
        public appUsersService: AppUsersService, public override helperService: HelperService, public override elementRef: ElementRef) {
        super(appUsersService, elementRef);
        this.setStore(this.store);
        this.currentRoute = 'appUsers';
    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? AppUsersViewDialogComponent : AppUsersEditDialogComponent;
        return AppUsersViewDialogComponent;
    }

    getDialogHeaderText(item: AppUser, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppAppUser';
                break;
            case 'pop_add':
                headerText = 'Add new AppAppUser';
                break;
            case 'pop_view':
                headerText = 'View AppAppUser';
                break;
        }
        return headerText;
    }

    override  prepareDynamicHtmlData() {
        this.htmlHeaderData = {
            total: this.listHomeCommonData.summaryData[0].total,
            avgNo: this.listHomeCommonData.summaryData[0].avgNo,
            maxNo: this.listHomeCommonData.summaryData[0].maxNo,
            minNo: this.listHomeCommonData.summaryData[0].minNo,
        }
    }

}

