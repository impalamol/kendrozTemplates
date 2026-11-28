import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PrivacyPolicy } from '../../../../core/model';
import { PrivacyPoliciesService } from '../privacyPolicies.service';
import { PrivacyPoliciesEditDialogComponent } from '../privacyPolicies-edit/privacyPolicies-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { PrivacyPoliciesViewDialogComponent } from '../privacyPolicies-view/privacyPolicies-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { PrivacyPolicyStore } from '../privacyPolicies.store';
@Component({
    selector: 'app-privacyPolicies-home',
    templateUrl: './privacyPolicies-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class PrivacyPoliciesHomeComponent extends HomeComponent<PrivacyPolicy> {
    typeName = 'privacyPolicy';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(PrivacyPolicyStore);
    privacyPoliciesService = inject(PrivacyPoliciesService);
    override elementRef = inject(ElementRef);
    privacyPoliciesData: PrivacyPolicy[] = [];

    constructor() {
        super(inject(PrivacyPoliciesService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.privacyPoliciesData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'privacyPolicies';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? PrivacyPoliciesViewDialogComponent : PrivacyPoliciesEditDialogComponent;
    }

    getDialogHeaderText(item: PrivacyPolicy, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit PrivacyPolicy';
                break;
            case 'pop_add':
                headerText = 'Add new PrivacyPolicy';
                break;
            case 'pop_view':
                headerText = 'View PrivacyPolicy';
                break;
        }
        return headerText;
    }

}
