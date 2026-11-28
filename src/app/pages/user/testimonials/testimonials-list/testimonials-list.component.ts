import { Component, HostListener, inject, effect, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Testimonial } from '../../../../core/model';
import { TestimonialsService } from '../testimonials.service';
import { TestimonialStore } from '../testimonials.store';
import { TestimonialsEditDialogComponent } from '../testimonials-edit/testimonials-edit.component';
import { HelperService } from '../../../../shared/helperService';
import { SharedModule } from '../../../../shared/shared.module';
import { ListComponent } from '../../../../sharedBase/baseListComponent';
import { TestimonialsViewDialogComponent } from '../testimonials-view/testimonials-view.component';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { BaseService } from '../../../../sharedBase/baseService';

@Component({
    selector: 'app-testimonials-list',
    standalone: true,
    imports: [SharedModule],
    templateUrl: './testimonials-list.component.html',    providers: [DialogService, ConfirmationService]
})

export class TestimonialsListComponent extends ListComponent<Testimonial> {
    typeName = 'testimonial';
    readonly store = inject(TestimonialStore);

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

    getComponentForDialog(type: string) {
        // return type === 'pop_view' ? TestimonialsViewDialogComponent : TestimonialsEditDialogComponent;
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
