import { Injectable } from '@angular/core';
import { ProductFaq } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ProductFaqsService extends BaseService<ProductFaq> {
    constructor() {
        super('ProductFaq');
    }
}
