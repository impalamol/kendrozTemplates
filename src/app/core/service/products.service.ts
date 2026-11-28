import { Injectable } from '@angular/core';
import { Product } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class ProductsService extends BaseService<Product> {
    constructor() {
        super('Product');
    }
}
