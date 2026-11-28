import { Injectable } from '@angular/core';
import { LimitedTimeSale } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class LimitedTimeSalesService extends BaseService<LimitedTimeSale> {
    constructor() {
        super('LimitedTimeSale');
    }
}
