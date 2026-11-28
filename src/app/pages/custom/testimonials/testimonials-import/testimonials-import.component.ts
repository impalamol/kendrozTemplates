import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Testimonial } from '../../../../core/model';
import { TestimonialsService } from '../testimonials.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-testimonials-import',
  templateUrl: './testimonials-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class TestimonialsImportComponent extends ImportComponent<Testimonial> {
  typeName = 'testimonial';
  constructor(
    public router: Router,
    public testimonialsService: TestimonialsService) {
    super(testimonialsService);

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
}
