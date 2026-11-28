import { Injectable } from '@angular/core';
import { OrderDetail } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class OrderDetailsService extends BaseService<OrderDetail> {
    constructor() {
        super('OrderDetail');
    }
}
