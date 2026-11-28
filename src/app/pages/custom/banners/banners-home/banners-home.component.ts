import { Component, ElementRef,inject, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { Banner } from '../../../../core/model';
import { BannersService } from '../banners.service';
import { BannersEditDialogComponent } from '../banners-edit/banners-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { BannersViewDialogComponent } from '../banners-view/banners-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { BannerStore } from '../banners.store';
@Component({
    selector: 'app-banners-home',
    templateUrl: './banners-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})

export class BannersHomeComponent extends HomeComponent<Banner> {
    typeName = 'banner';
    htmlHeaderData: any = {};
    readonly store = inject(BannerStore);
    constructor(public override dialogService: DialogService,
        public router: Router, public override confirmationService: ConfirmationService,
        public bannersService: BannersService, public override helperService: HelperService, public override elementRef: ElementRef) {
        super(bannersService, elementRef);
        this.setStore(this.store);
        this.currentRoute = 'banners';
    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? BannersViewDialogComponent : BannersEditDialogComponent;
        return BannersViewDialogComponent;
    }

    getDialogHeaderText(item: Banner, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit AppBanner';
                break;
            case 'pop_add':
                headerText = 'Add new AppBanner';
                break;
            case 'pop_view':
                headerText = 'View AppBanner';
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
        console.log('this.listHomeCommonData', this.listHomeCommonData);
    }

}

