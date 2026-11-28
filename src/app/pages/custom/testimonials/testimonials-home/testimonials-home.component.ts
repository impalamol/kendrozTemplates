import { Component, effect, ElementRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Testimonial } from '../../../../core/model';
import { TestimonialsService } from '../testimonials.service';
import { TestimonialsEditDialogComponent } from '../testimonials-edit/testimonials-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { TestimonialsViewDialogComponent } from '../testimonials-view/testimonials-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { HomeComponent } from '../../../../sharedBase/baseHomeComponent';
import { SharedModule } from '../../../../shared/shared.module';
import { TestimonialStore } from '../testimonials.store';
@Component({
    selector: 'app-testimonials-home',
    templateUrl: './testimonials-home.component.html',    providers: [DialogService, ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})

export class TestimonialsHomeComponent extends HomeComponent<Testimonial> {
    typeName = 'testimonial';
    htmlHeaderData: { total: number; avgNo: number; maxNo: number; minNo: number } = { total: 0, avgNo: 0, maxNo: 0, minNo: 0 };
    readonly store = inject(TestimonialStore);
    testimonialsService = inject(TestimonialsService);
    override elementRef = inject(ElementRef);
    testimonialsData: Testimonial[] = [];

    constructor() {
        super(inject(TestimonialsService), inject(ElementRef));
        this.setStore(this.store);
        effect(() => {
            this.testimonialsData = this.store.list.entities();
        });
        this.store.loadList({});
        this.currentRoute = 'testimonials';
    }

    getComponentForDialog(type: string) {
        return type === 'pop_view' ? TestimonialsViewDialogComponent : TestimonialsEditDialogComponent;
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
