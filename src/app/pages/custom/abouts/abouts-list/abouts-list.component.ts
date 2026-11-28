import { BrandFeaturesComponent } from '../../../../components/brand-features/brand-features.component';
import { Component, ElementRef, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { About } from '../../../../core/model';
import { AboutsService } from '../abouts.service';
import { AboutStore } from '../abouts.store';
import { AboutsEditDialogComponent } from '../abouts-edit/abouts-edit.component';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { AboutsViewDialogComponent } from '../abouts-view/abouts-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { VariantStore } from '../../../../variant.store';

export interface AboutBreadcrumb {
    /** i18n key. */
    label: string;
    /** Omitted for the active (last) crumb. */
    link?: string;
}

/** Shown in place of the About image when this vendor hasn't uploaded one yet. */
const ABOUT_GALLERY_ICONS = ['ri-building-4-line'];

const ABOUT_BREADCRUMBS: AboutBreadcrumb[] = [
    { label: 'about.hero.breadcrumbHome', link: '/home' },
    { label: 'about.hero.breadcrumbAbout' },
];

@Component({
    selector: 'app-abouts-list',
    standalone: true,
    imports: [SharedModule, BrandFeaturesComponent],
    templateUrl: './abouts-list.component.html',
    providers: [DialogService, ConfirmationService]
})

export class AboutsListComponent extends ListComponent<About> {
    typeName = 'about';
    readonly store = inject(AboutStore);
    readonly variantStore = inject(VariantStore);

    readonly breadcrumbs = ABOUT_BREADCRUMBS;
    readonly galleryIcons = ABOUT_GALLERY_ICONS;
    /** The admin-managed About record for this vendor (About/Get): the page shows only this, nothing static. */
    readonly aboutRecord = computed(() => this.store.list.entities()?.[0]);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public aboutsService: AboutsService) {
        super(aboutsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_abouts_list';


        this.cols = [
			 {field: 'id', header: 'Id' },
			 {field: 'name', header: 'Title' },
			 {field: 'subTitle', header: 'Sub Title' },
			 {field: 'description', header: 'Description' },
			 {field: 'image', header: 'Image' },
			 {field: 'foundedYear', header: 'Founded Year' },
			 {field: 'vendorId', header: 'Vendor' },
			 {field: 'vendorName', header: 'Vendor' },
			 {field: 'createDate', header: 'Create Date' },
			 {field: 'updateDate', header: 'Update Date' },
			 {field: 'deleteDate', header: 'Delete Date' },
			 {field: 'createById', header: 'Create By Id' },
			 {field: 'updateById', header: 'Update By Id' },
			 {field: 'deleteById', header: 'Delete By Id' },
			 {field: 'isDelete', header: 'Is Delete' },
 		];

        this.currentRoute = 'abouts';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? AboutsViewDialogComponent : AboutsEditDialogComponent;
        return AboutsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: About, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit About';
                break;
            case 'pop_add':
                headerText = 'Add new About';
                break;
            case 'pop_view':
                headerText = 'View About';
                break;
        }
        return headerText;
    }
}
