import { Injectable } from '@angular/core';
import { TermCondition } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class TermConditionsService extends BaseService<TermCondition> {
    constructor() {
        super('TermCondition');
    }
}
