import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Faq } from '../../../../core/model';
import { FaqsService } from '../faqs.service';
import { FaqStore } from '../faqs.store';
import { FaqsEditDialogComponent } from '../faqs-edit/faqs-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { FaqsViewDialogComponent } from '../faqs-view/faqs-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';
import { ScrollIntoViewDirective } from '../../../../shared/Directive/scroll-into-view.directive';
import { VariantConfigService } from '../../../../variant-config.service';
import { VariantStore } from '../../../../variant.store';
import { LegalSection } from '../../../../components/legal-page/legal-page.component';

@Component({
    selector: 'app-faqs-list',
    standalone: true,
    imports: [SharedModule, ScrollIntoViewDirective],
    templateUrl: './faqs-list.component.html',
    providers: [DialogService, ConfirmationService]
})

export class FaqsListComponent extends ListComponent<Faq> {
    typeName = 'faq';
    readonly store = inject(FaqStore);
    readonly variantStore = inject(VariantStore);
    private readonly variantConfig = inject(VariantConfigService);

    // The active store's own FAQs (About/Get-style vendor scoping), built from the list the base
    // ListComponent lifecycle already loads into store.list - see the effect below.
    sections: LegalSection[] = [];
    /** Which accordion item is expanded (null: none). The first question opens by default. */
    openIndex: number | null = 0;
    /** The most recent active FAQ's updateDate/createDate (empty: none loaded yet) - variants 2-6. */
    lastUpdated = '';

    toggle(i: number): void {
        this.openIndex = this.openIndex === i ? null : i;
    }

    /** Text typed in the FAQ search box. */
    faqQuery = '';

    /** The questions matching the search (question or answer text), each with its original index. */
    get visibleSections(): { section: LegalSection; index: number }[] {
        const q = this.faqQuery.trim().toLowerCase();
        return this.sections
            .map((section, index) => ({ section, index }))
            .filter(({ section }) => {
                if (!q) return true;
                const answer = section.content.map((block) => ('text' in block ? block.text : '')).join(' ');
                return (section.heading + ' ' + answer).toLowerCase().includes(q);
            });
    }

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public faqsService: FaqsService) {
        super(faqsService, elementRef);
        this.setStore(this.store);

        // Scope the list load itself to this vendor (Get respects a vendorId condition) instead of
        // fetching every vendor's FAQs and filtering client-side.
        const vendorId = this.variantConfig.vendorId();
        if (vendorId) {
            this.search = { vendorId };
        }

        effect(() => {
            const faqs = this.store.list.entities() as Faq[] | undefined;
            if (!faqs) return;
            const active = faqs
                .filter((faq) => faq.isActive !== false && faq.name && faq.answer)
                .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
            this.sections = active.map((faq) => ({
                heading: faq.name!,
                content: [{ type: 'p', text: faq.answer! }],
            }));

            const dates = active
                .map((faq) => faq.updateDate ?? faq.createDate)
                .filter((d): d is Date => !!d)
                .map((d) => new Date(d).getTime());
            const latest = dates.length ? Math.max(...dates) : null;
            this.lastUpdated = latest ? new Date(latest).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';
        });

        this.searchKey = this.router.url + '_faqs_list';


        this.cols = [
			 {field: 'id', header: 'Id' }, 
			 {field: 'name', header: 'Question' }, 
			 {field: 'answer', header: 'Answer' }, 
			 {field: 'faqType', header: 'FaqType' }, 
			 {field: 'sortOrder', header: 'Sort Order' }, 
			 {field: 'isActive', header: 'Is Active' }, 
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

        this.currentRoute = 'faqs';

    }

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? FaqsViewDialogComponent : FaqsEditDialogComponent;
        return FaqsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Faq, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Faq';
                break;
            case 'pop_add':
                headerText = 'Add new Faq';
                break;
            case 'pop_view':
                headerText = 'View Faq';
                break;
        }
        return headerText;
    }
}
