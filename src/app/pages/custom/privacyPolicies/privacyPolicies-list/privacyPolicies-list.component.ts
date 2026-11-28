import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { PrivacyPolicy } from '../../../../core/model';
import { PrivacyPoliciesService } from '../privacyPolicies.service';
import { PrivacyPolicyStore } from '../privacyPolicies.store';
import { PrivacyPoliciesEditDialogComponent } from '../privacyPolicies-edit/privacyPolicies-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { PrivacyPoliciesViewDialogComponent } from '../privacyPolicies-view/privacyPolicies-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';
import { ScrollIntoViewDirective } from '../../../../shared/Directive/scroll-into-view.directive';
import { LegalPageComponent, LegalSection } from '../../../../components/legal-page/legal-page.component';
import { VariantStore } from '../../../../variant.store';
import { VariantConfigService } from '../../../../variant-config.service';

@Component({
    selector: 'app-privacyPolicies-list',
    standalone: true,
    imports: [SharedModule, ScrollIntoViewDirective, LegalPageComponent],
    templateUrl: './privacyPolicies-list.component.html',
    providers: [DialogService, ConfirmationService]
})

export class PrivacyPoliciesListComponent extends ListComponent<PrivacyPolicy> {
    typeName = 'privacyPolicy';
    readonly store = inject(PrivacyPolicyStore);
    readonly variantStore = inject(VariantStore);
    private readonly variantConfig = inject(VariantConfigService);



    /** The most recent updateDate/createDate across this vendor's policy records (empty: none loaded yet). */
    lastUpdated = '';

    /** Each PrivacyPolicy record is one section: name is the heading, subTitle+description are its body. */
    sections: LegalSection[] = [];

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public privacyPoliciesService: PrivacyPoliciesService) {
        super(privacyPoliciesService, elementRef);
        this.setStore(this.store);

        // Scope the list load itself to this vendor (Get respects a vendorId condition) instead of
        // fetching every vendor's policy records and filtering client-side.
        const vendorId = this.variantConfig.vendorId();
        if (vendorId) {
            this.search = { vendorId };
        }

        effect(() => {
            const policies = this.store.list.entities() as PrivacyPolicy[] | undefined;
            if (!policies) return;
            // Only the first matching record is the page's Privacy Policy document - the rest
            // are this vendor's other policy records (cookie, retention, ...), not shown here.
            const policy = policies
                .filter((p) => p.isActive !== false && p.name && p.description)
                .sort((a, b) => (a.id ?? 0) - (b.id ?? 0))[0];

            this.sections = policy ? [{
                heading: policy.name!,
                content: [
                    ...(policy.subTitle ? [{ type: 'subHeading' as const, text: policy.subTitle }] : []),
                    { type: 'p' as const, text: decodeHtmlEntities(policy.description!) },
                ],
            }] : [];

            const date = policy?.updateDate ?? policy?.createDate;
            const parsed = date ? new Date(date) : null;
            this.lastUpdated = parsed ? parsed.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';
        });

        this.searchKey = this.router.url + '_privacyPolicies_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Title' }, 
			 {field: 'subTitle', header: 'Sub Title' }, 
			 {field: 'description', header: 'Description' }, 
			 {field: 'image', header: 'Image' }, 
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

        this.currentRoute = 'privacyPolicies';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? PrivacyPoliciesViewDialogComponent : PrivacyPoliciesEditDialogComponent;
        return PrivacyPoliciesViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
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

/**
 * Some records come back from the API with their rich text HTML-entity-escaped (e.g. "&lt;p&gt;"
 * instead of "<p>"), which [innerHTML] then shows as literal tag text instead of real markup.
 * Decoding is a no-op on already-correct HTML, so this is always safe to run.
 */
function decodeHtmlEntities(value: string): string {
    return value
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#0?39;/g, '\'')
        .replace(/&amp;/g, '&');
}
