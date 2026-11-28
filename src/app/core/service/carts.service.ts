import { Injectable } from '@angular/core';
import { Cart } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class CartsService extends BaseService<Cart> {
    constructor() {
        super('Cart');
    }
}
