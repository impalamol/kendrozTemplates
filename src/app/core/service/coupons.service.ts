import { Injectable } from '@angular/core';
import { Coupon } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class CouponsService extends BaseService<Coupon> {
    constructor() {
        super('Coupon');
    }
}
