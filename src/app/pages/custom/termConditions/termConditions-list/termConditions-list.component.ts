import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { TermCondition } from '../../../../core/model';
import { TermConditionsService } from '../termConditions.service';
import { TermConditionStore } from '../termConditions.store';
import { TermConditionsEditDialogComponent } from '../termConditions-edit/termConditions-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { TermConditionsViewDialogComponent } from '../termConditions-view/termConditions-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';
import { ScrollIntoViewDirective } from '../../../../shared/Directive/scroll-into-view.directive';
import { LegalPageComponent, LegalSection } from '../../../../components/legal-page/legal-page.component';
import { VariantStore } from '../../../../variant.store';
import { VariantConfigService } from '../../../../variant-config.service';

@Component({
    selector: 'app-termConditions-list',
    standalone: true,
    imports: [SharedModule, ScrollIntoViewDirective, LegalPageComponent],
    templateUrl: './termConditions-list.component.html',
    providers: [DialogService, ConfirmationService]
})

export class TermConditionsListComponent extends ListComponent<TermCondition> {
    typeName = 'termCondition';
    readonly store = inject(TermConditionStore);
    readonly variantStore = inject(VariantStore);
    private readonly variantConfig = inject(VariantConfigService);



    /** The matching record's updateDate/createDate (empty: none loaded yet). */
    lastUpdated = '';

    /** The single matching TermCondition record: name is the heading, subTitle+description are its body. */
    sections: LegalSection[] = [];

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public termConditionsService: TermConditionsService) {
        super(termConditionsService, elementRef);
        this.setStore(this.store);

        // Scope the list load itself to this vendor (Get respects a vendorId condition) instead of
        // fetching every vendor's term records and filtering client-side.
        const vendorId = this.variantConfig.vendorId();
        if (vendorId) {
            this.search = { vendorId };
        }

        effect(() => {
            const terms = this.store.list.entities() as TermCondition[] | undefined;
            if (!terms) return;
            // Only the first matching record is the page's Terms & Conditions document - the rest
            // are this vendor's other term records (if any), not shown here.
            const term = terms
                .filter((t) => t.isActive !== false && t.name && t.description)
                .sort((a, b) => (a.id ?? 0) - (b.id ?? 0))[0];

            this.sections = term ? [{
                heading: term.name!,
                content: [
                    ...(term.subTitle ? [{ type: 'subHeading' as const, text: term.subTitle }] : []),
                    { type: 'p' as const, text: this.decodeIfDoubleEscaped(term.description!) },
                ],
            }] : [];

            const date = term?.updateDate ?? term?.createDate;
            const parsed = date ? new Date(date) : null;
            this.lastUpdated = parsed ? parsed.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';
        });

        this.searchKey = this.router.url + '_termConditions_list';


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

        this.currentRoute = 'termConditions';

    }

    // Some records were saved with their HTML markup entity-escaped (e.g. "&lt;p&gt;" instead of
    // "<p>"), so [innerHTML] shows the raw tags as text instead of rendering them. Decode once, but
    // only when the text actually looks like escaped markup, so normal plain-text descriptions are untouched.
    private decodeIfDoubleEscaped(text: string): string {
        if (!/&lt;\/?[a-z][^&]*?&gt;/i.test(text)) return text;
        return text
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&amp;/g, '&');
    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? TermConditionsViewDialogComponent : TermConditionsEditDialogComponent;
        return TermConditionsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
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
