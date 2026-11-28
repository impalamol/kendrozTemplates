import { Injectable } from '@angular/core';
import { BillingAddress } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class BillingAddressesService extends BaseService<BillingAddress> {
    constructor() {
        super('BillingAddress');
    }
}
