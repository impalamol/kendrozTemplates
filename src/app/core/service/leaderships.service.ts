import { Injectable } from '@angular/core';
import { Leadership } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class LeadershipsService extends BaseService<Leadership> {
    constructor() {
        super('Leadership');
    }
}
