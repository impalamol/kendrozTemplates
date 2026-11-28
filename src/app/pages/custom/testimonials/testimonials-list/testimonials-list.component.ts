import { Component, inject, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Testimonial } from '../../../../core/model';
import { TestimonialsService } from '../testimonials.service';
import { TestimonialStore } from '../testimonials.store';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { TestimonialsViewDialogComponent } from '../testimonials-view/testimonials-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { EmptyStateComponent } from '../../../../components/empty-state/empty-state.component';
import { VariantStore } from '../../../../variant.store';

@Component({
    selector: 'app-testimonials-list',
    standalone: true,
    imports: [SharedModule, EmptyStateComponent],
    templateUrl: './testimonials-list.component.html',
    providers: [DialogService, ConfirmationService]
})

export class TestimonialsListComponent extends ListComponent<Testimonial> {
    typeName = 'testimonial';
    readonly store = inject(TestimonialStore);
    readonly variantStore = inject(VariantStore);

    constructor(
        public router: Router,
        public override elementRef: ElementRef,
        public testimonialsService: TestimonialsService) {
        super(testimonialsService, elementRef);
        this.setStore(this.store);

        this.searchKey = this.router.url + '_testimonials_list';

        this.cols = [
			 {field: 'id', header: 'Id' },
			 {field: 'name', header: 'Name ' },
			 {field: 'title', header: 'Title' },
			 {field: 'description', header: 'Description' },
			 {field: 'uploadPhoto', header: 'Upload Photo' },
			 {field: 'rating', header: 'Rating' },
			 {field: 'designation', header: 'Designation' },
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

        this.currentRoute = 'testimonials';
    }

    /** Which of the page's 6 designs to show (variant-config.json testimonialsPage.testimonialList). */
    get layoutVariant(): number {
        return this.variantStore.testimonialList() ?? 1;
    }

    readonly breadcrumbLinks = [
        { label: 'navbar.home', link: '/home' },
        { label: 'testimonialsPage.breadcrumb' },
    ];

    // Same clamp-to-0-5 rule as the home page's testimonials section, so the two agree
    // on how a free-text rating value renders as stars.
    filledStars(item: any): number[] {
        const raw = Number(item?.rating);
        const rating = Number.isFinite(raw) ? Math.min(5, Math.max(0, Math.round(raw))) : 5;
        return Array(rating).fill(0);
    }

    emptyStars(item: any): number[] {
        return Array(5 - this.filledStars(item).length).fill(0);
    }

    getComponentForDialog(type: string) {
        return TestimonialsViewDialogComponent;
    }

    goto(url: any) {
        this.helperService.routeNavigate(url);
    }

    getDialogHeaderText(item: Testimonial, type: string) {
        let headerText = '';
        switch (type) {
            case 'pop_edit':
                headerText = 'Edit Testimonial';
                break;
            case 'pop_add':
                headerText = 'Add new Testimonial';
                break;
            case 'pop_view':
                headerText = 'View Testimonial';
                break;
        }
        return headerText;
    }
}
