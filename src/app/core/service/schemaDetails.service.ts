import { Injectable } from '@angular/core';
import { SchemaDetail } from '../model';
import { BaseService } from '../../sharedBase/baseService';
@Injectable({
    providedIn: 'root'
})

export class SchemaDetailsService extends BaseService<SchemaDetail> {
    constructor() {
        super('SchemaDetail');
    }
}
