import { Injectable } from '@angular/core';
import { Testimonial } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class TestimonialsService extends BaseService<Testimonial> {
    constructor() {
        super('Testimonial');
    }
}
