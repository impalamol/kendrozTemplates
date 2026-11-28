import { Injectable } from '@angular/core';
import { Vendor } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class VendorsService extends BaseService<Vendor> {
    constructor() {
        super('Vendor');
    }
}
