import { Component, effect, ElementRef, inject } from '@angular/core';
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
    standalone: true,
    imports: [SharedModule]
})

export class AppUsersHomeComponent extends HomeComponent<AppUser> {
    typeName = 'appUser';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(AppUserStore);
    appUsersService = inject(AppUsersService);
    override elementRef = inject(ElementRef);
    appUsersData: AppUser[] = [];

    constructor() {
        super(inject(AppUsersService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.appUsersData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'appUsers';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? AppUsersViewDialogComponent : AppUsersEditDialogComponent;
    }

    getDialogHeaderText(item: AppUser, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppUser';
                break;
            case 'pop_add':
                headerText = 'Add new AppUser';
                break;
            case 'pop_view':
                headerText = 'View AppUser';
                break;
        }
        return headerText;
    }

}
