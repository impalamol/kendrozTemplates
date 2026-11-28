import { Injectable } from '@angular/core';
import { Faq } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class FaqsService extends BaseService<Faq> {
    constructor() {
        super('Faq');
    }
}
