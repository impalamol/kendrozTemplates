import { Injectable } from '@angular/core';
import { Enquiry } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class EnquiriesService extends BaseService<Enquiry> {
    constructor() {
        super('Enquiry');
    }
}
