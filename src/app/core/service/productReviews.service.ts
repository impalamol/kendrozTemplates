import { Injectable } from '@angular/core';
import { ProductReview } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ProductReviewsService extends BaseService<ProductReview> {
    constructor() {
        super('ProductReview');
    }
}
